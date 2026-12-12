export const dynamic = "force-dynamic";
import { getUserFromToken } from "@/app/lib/auth";
import { connectDB } from "@/app/lib/mongodb";
import User from "@/app/models/user";

export async function GET() {
  try {
    const user = await getUserFromToken();

    if (!user) {
      return Response.json({ message: "Unauthorized", pages: [] }, { status: 401 });
    }

    await connectDB();
    const dbUser = await User.findById(user.userId);

    if (!dbUser || !dbUser.notion?.accessToken || !dbUser.notion?.connected) {
      return Response.json(
        { message: "Notion is not connected", pages: [] },
        { status: 400 }
      );
    }

    // Query Notion Search API to list accessible pages
    const response = await fetch("https://api.notion.com/v1/search", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${dbUser.notion.accessToken}`,
        "Notion-Version": "2022-06-28",
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        filter: {
          value: "page",
          property: "object",
        },
        page_size: 15,
      }),
    });

    if (!response.ok) {
      const errData = await response.json();
      console.error("Notion search API error:", errData);
      return Response.json(
        { message: "Failed to fetch Notion pages", pages: [] },
        { status: response.status }
      );
    }

    const data = await response.json();
    const results = data.results || [];

    const pages = results.map((page: any) => {
      // Extract title from properties
      let title = "Untitled Page";
      const props = page.properties || {};

      for (const key of Object.keys(props)) {
        if (props[key]?.type === "title" && Array.isArray(props[key].title)) {
          const plainTexts = props[key].title.map((t: any) => t.plain_text).join("");
          if (plainTexts) title = plainTexts;
          break;
        }
      }

      return {
        id: page.id,
        title,
        url: page.url,
        icon: page.icon?.emoji || null,
        lastEditedTime: page.last_edited_time,
      };
    });

    return Response.json({
      success: true,
      workspaceName: dbUser.notion.workspaceName,
      count: pages.length,
      pages,
    });
  } catch (error) {
    console.error("Notion pages fetch error:", error);
    return Response.json(
      { message: "Internal server error fetching Notion pages", pages: [] },
      { status: 500 }
    );
  }
}

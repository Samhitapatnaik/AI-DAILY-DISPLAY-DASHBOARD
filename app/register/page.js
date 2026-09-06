"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function RegisterPage() {
  const router = useRouter();

  const [name, setName] = useState("");
  const [gmail, setGmail] = useState("");
  const [password, setPassword] = useState("");

  const handleRegister=async(e) =>{
    e.preventDefault();
    try{
         const response=await fetch("/api/register",{
          method:"post",
          headers:{
            "Content-Type":"appilication/json",
          },
          body: JSON.stringify({
            name,
            gmail,
            password
          })
         });

         const data=await response.json();

         if(!response.ok){
          alert(data.message);
          return;
         }

          alert("Acoount created successfully");
          router.push("/login")
    }catch(error){
  console.error(error);
    alert("Something went wrong");
    }
  }

 

  return (
    <div className="auth-container">
      <div className="auth-card">
        <h1>Create Account</h1>
        <p>Sign up to get started</p>

        <form onSubmit={handleRegister}>
          <div>
            <label>Name</label>
            <input
              type="text"
              placeholder="Enter your name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          </div>

          <div>
            <label>Gmail</label>
            <input
              type="email"
              placeholder="Enter your Gmail"
              value={gmail}
              onChange={(e) => setGmail(e.target.value)}
              required
            />
          </div>

          <div>
            <label>Password</label>
            <input
              type="password"
              placeholder="Enter password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          <button type="submit">
            Sign Up
          </button>
        </form>

        <p>
          Already have an account?{" "}
          <span
            onClick={() => router.push("/login")}
            style={{ cursor: "pointer" }}
          >
            Sign In
          </span>
        </p>
      </div>
    </div>
  );
  //console.log({ name, gmail, password });
}
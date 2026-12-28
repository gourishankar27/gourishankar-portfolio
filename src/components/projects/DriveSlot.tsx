"use client";
import dynamic from "next/dynamic";

// Keep the client split here so Next can server-render the command table
// without preloading the Mecanum interaction on every project detail page.
export default dynamic(() => import("./Drive"));

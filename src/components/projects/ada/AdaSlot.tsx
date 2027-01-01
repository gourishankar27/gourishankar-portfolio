"use client";

import dynamic from "next/dynamic";

// Ship the recording controls, client gallery and replay data only on ADA's page.
// Keep SSR so deep links and the opening source trace also work without JS.
export default dynamic(() => import("./Showcase"));

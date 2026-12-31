"use client";

import {createContext} from "react";
import type {StudyScope} from "@/lib/dashboard/toolRoutes";

/** Only the active student's selected grade/board is shared with the topbar. */
export const DashboardSearchScopeSetter=createContext<(scope:StudyScope|undefined)=>void>(()=>{});

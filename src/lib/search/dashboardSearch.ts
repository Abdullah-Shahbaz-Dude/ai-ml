import {dashboardAcademySubjectHref,dashboardMockPapersHref,dashboardToolHref,type StudyScope} from "@/lib/dashboard/toolRoutes";
import type {SearchEntry} from "./siteSearch";

const SUBJECTS=new Set(["physics","math","computer","chemistry","biology"]);
const SEGMENT=/^[a-zA-Z0-9][a-zA-Z0-9._-]{0,200}$/;
const NATIVE_TOOLS=new Set(["/academy","/focus-rooms","/test-session","/mistakes","/ai-tutor"]);

/**
 * The index contains public canonical URLs only. A signed-in student's existing
 * authorized study scope elects corresponding native dashboard destinations.
 * Other classes and other subject areas remain public links; the server still
 * enforces user role and class/board authorization for every native route.
 */
export function resolveSearchHref(entry:SearchEntry,scope?:StudyScope):{href:string;native:boolean}{
  const href=entry[0];
  if(!scope)return {href,native:false};
  let url:URL;
  try{url=new URL(href,"https://internal.invalid");}catch{return {href,native:false};}
  if(url.origin!=="https://internal.invalid"||url.search||url.hash)return {href,native:false};
  const parts=url.pathname.split("/").filter(Boolean);
  if(parts[0]==="academy"&&parts[1]===scope.grade&&SUBJECTS.has(parts[2]??"")&&
    parts.length>=3&&parts.length<=7&&parts.slice(2).every(segment=>SEGMENT.test(segment))){
    if(parts.length===4)return {href,native:false}; // no standalone module route
    return {href:dashboardAcademySubjectHref(scope,parts[2])+(parts.length>3?"/"+parts.slice(3).join("/"):""),native:true};
  }
  if(scope.board==="punjab"&&parts[0]==="academy"&&parts[1]==="exam-prep"&&parts[2]==="mock-papers"){
    if(parts.length===3)return {href:dashboardMockPapersHref(scope),native:true};
    if(parts.length===4&&entry[2]==="paper"&&SEGMENT.test(parts[3])){
      // Published grade 9 Physics uses an older slug; the same grade marker
      // appears in all current published Punjab paper IDs.
      const grade=scope.grade.replace("th","");
      if(new RegExp(`(?:^|-)class-${grade}(?:-|$)`).test(parts[3]))return {href:dashboardMockPapersHref(scope,parts[3]),native:true};
    }
  }
  if(NATIVE_TOOLS.has(url.pathname))return {href:dashboardToolHref(href,true,scope),native:true};
  return {href,native:false};
}

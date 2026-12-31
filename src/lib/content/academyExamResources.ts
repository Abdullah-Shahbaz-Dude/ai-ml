import type { CourseExtraItem } from "./courseExtrasTypes";
const pectaa="https://pectaa.edu.pk/curriculum-compliance/";
const als11="https://pectaa.edu.pk/wp-content/uploads/2026/11/ALP-Notification-Grade-11.pdf";
const als12="https://pectaa.edu.pk/wp-content/uploads/2026/11/ALPs-Notification-14.11.2026-1258-2.pdf";
const pastPapers: Record<string,{href:string;title:string}> = {
 "9th":{href:"https://web.bisemultan.edu.pk/question-papers-with-key-ssc-part-i-9th-2nd-annual-2026-examination/",title:"BISE Multan · Grade 9 second annual 2026"},
 "10th":{href:"https://web.bisemultan.edu.pk/question-papers-with-key-ssc-part-ii-10th-1st-annual-2026-examination/",title:"BISE Multan · Grade 10 first annual 2026"},
 "11th":{href:"https://web.bisemultan.edu.pk/past-papers-part-i/",title:"BISE Multan · HSSC Part I past papers"},
 "12th":{href:"https://web.bisemultan.edu.pk/question-papers-with-key-hssc-part-ii-12th-1st-annual-2026-examination/",title:"BISE Multan · Grade 12 first annual 2026"}
};
const hsscPages: Record<string,Record<string,number>> = {"11th":{math:24,physics:33,computer:43},"12th":{math:36,physics:19,computer:44}};
const fsdMock: Record<string,string> = {
 math:"https://bisefsd.edu.pk/downloads/uploads/9f4403c5dc5241e2b2f61a37db71d94f-2026-12-14_0700_Math_Complete.pdf",
 physics:"https://bisefsd.edu.pk/downloads/uploads/585a20ed1a6b41b4bb6fad9c99bc1c7c-2026-12-16_0700_Physics_Complete.pdf",
 computer:"https://bisefsd.edu.pk/downloads/uploads/b2e3eed47b3948b08c391ed2500f77e6-2026-12-21_0700_Computer_Science_Complete.pdf"
};
export function getBookExamResources(grade:string,subject:string,mock:{href:string;label:string}|null,existing:CourseExtraItem[]):CourseExtraItem[]{
 if(!pastPapers[grade]||!["math","physics","computer"].includes(subject))return existing;
 const name=({math:"Mathematics",physics:"Physics",computer:"Computer Science"} as Record<string,string>)[subject];
 const currentClass=grade.replace("th","");
 const item=(id:string,title:string,description:string,href:string,badge:string,meta:string):CourseExtraItem=>({id,title,description,href,badge,meta,status:"available"});
 const resources:CourseExtraItem[]=[];
 if(mock)resources.push(item("toi-mock",`TOI 2027 Class ${currentClass} ${name} mock paper`,"Published practice paper, timed test and worked marking key.",mock.href,"Practice paper","Theory of Intelligence"));
 resources.push(item("official-pectaa-index","Official Punjab curriculum and model-paper library",`PECTAA official notices and resources for Grade ${currentClass}. ${grade==="9th"&&subject==="computer"?"Check the latest revision; the revised Grade 9 CS paper is not verified here.":"Use the latest notification for your class and subject."}`,pectaa,"Official source","PECTAA"));
 const page=hsscPages[grade]?.[subject];
 if(page)resources.push(item("official-hssc-scheme",`PECTAA Grade ${currentClass} ${name} ALP and model-paper notification`,"Official notification, opened at the subject section.",(grade==="11th"?als11:als12)+"#page="+page,"Official PDF","PECTAA"));
 if(grade==="10th"&&fsdMock[subject])resources.push(item("official-fsd-mock",`BISE Faisalabad Grade 10 ${name} mock and marking rubric`,"Board-specific 2026–27 mock assessment, not an annual examination paper.",fsdMock[subject],"Official mock PDF","BISE Faisalabad"));
 const past=pastPapers[grade];
 resources.push(item("official-multan-past",past.title,"Official board paper archive/listing; historical papers may follow a previous syllabus.",past.href,"Past paper listing","BISE Multan"));
 resources.push(item("toi-chapter-practice",`Class ${currentClass} ${name} chapter practice`,"Use the published textbook lesson and question links for revision.",`/academy/${grade}/${subject}#chapters-curriculum`,"Practice","Theory of Intelligence"));
 return [...resources,...existing.filter(e=>!resources.some(r=>r.href&&r.href===e.href))];
}

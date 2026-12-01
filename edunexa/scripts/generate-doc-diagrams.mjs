import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const output = path.join(root, "docs", "diagrams");
fs.mkdirSync(output, { recursive: true });

const colors = {
  ink: "#292622",
  line: "#c9c1b5",
  amber: "#fbf0d9",
  accent: "#e5a332",
  white: "#ffffff",
  canvas: "#f5f3ee",
  blue: "#eaf2fb",
  green: "#e8f4ea",
  red: "#fae9e6",
};
const xml = (value) => String(value).replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;");
let idCounter = 2;

function node(value, x, y, w = 170, h = 56, shape = "rounded", fill = colors.white, extra = "") {
  const id = `n${idCounter++}`;
  const base = `whiteSpace=wrap;html=0;strokeColor=${colors.line};strokeWidth=1.5;fillColor=${fill};fontColor=${colors.ink};fontSize=14;align=center;verticalAlign=middle;spacing=8;`;
  const shapeStyle = shape === "start" ? "ellipse;aspect=fixed;" : shape === "decision" ? "rhombus;" : shape === "actor" ? "shape=umlActor;verticalLabelPosition=bottom;verticalAlign=top;" : shape === "store" ? "shape=cylinder3;boundedLbl=1;backgroundOutline=1;" : shape === "process" ? "ellipse;" : shape === "state" ? "ellipse;" : shape === "system" ? "rounded=1;arcSize=12;" : "rounded=1;arcSize=12;";
  return { id, cell: `<mxCell id="${id}" value="${xml(value)}" style="${shapeStyle}${base}${extra}" vertex="1" parent="1"><mxGeometry x="${x}" y="${y}" width="${w}" height="${h}" as="geometry"/></mxCell>` };
}

function edge(source, target, label = "", extra = "") {
  const id = `e${idCounter++}`;
  const style = `edgeStyle=orthogonalEdgeStyle;rounded=1;orthogonalLoop=1;jettySize=auto;html=0;strokeColor=${colors.ink};strokeWidth=1.5;endArrow=block;endFill=1;fontSize=12;labelBackgroundColor=${colors.white};${extra}`;
  return `<mxCell id="${id}" value="${xml(label)}" style="${style}" edge="1" parent="1" source="${source}" target="${target}"><mxGeometry relative="1" as="geometry"/></mxCell>`;
}

function writeDiagram(filename, title, width, height, cells) {
  idCounter = 2;
  const rootCells = ['<mxCell id="0"/>', '<mxCell id="1" parent="0"/>', ...cells].join("");
  const content = `<?xml version="1.0" encoding="UTF-8"?><mxfile host="app.diagrams.net" agent="EduNexa documentation generator" version="24.7.17"><diagram id="${xml(filename)}" name="${xml(title)}"><mxGraphModel dx="${width}" dy="${height}" grid="1" gridSize="10" guides="1" tooltips="1" connect="1" arrows="1" fold="1" page="1" pageScale="1" pageWidth="${width}" pageHeight="${height}" math="0" shadow="0"><root>${rootCells}</root></mxGraphModel></diagram></mxfile>`;
  fs.writeFileSync(path.join(output, filename), content, "utf8");
}

function boxes(items) { return items.map(([label, x, y, w, h, shape = "rounded", fill = colors.white]) => node(label, x, y, w, h, shape, fill)); }

// 1. Context: external actors and systems stay outside the application boundary.
{
  const ns = boxes([
    ["Student", 40, 100, 120, 90, "actor", colors.blue], ["Teacher", 40, 230, 120, 90, "actor", colors.blue],
    ["Parent", 40, 360, 120, 90, "actor", colors.blue], ["Admin", 40, 490, 120, 90, "actor", colors.blue],
    ["EduNexa LMS\nNext.js UI + server", 390, 240, 300, 190, "system", colors.amber],
    ["Auth provider\nAuth.js / Google OAuth", 870, 70, 230, 100, "rounded", colors.blue],
    ["AI provider\nGemini API (optional)", 870, 250, 230, 100, "rounded", colors.blue],
    ["PostgreSQL\nPrisma data store", 870, 440, 230, 100, "store", colors.green],
  ]);
  const [s,t,p,a,app,auth,ai,db] = ns;
  writeDiagram("01-system-context.drawio", "System Context", 1160, 640, [
    ...ns.map((n) => n.cell), edge(s.id, app.id, "study and submit"), edge(t.id, app.id, "teach and assess"), edge(p.id, app.id, "monitor linked learner"), edge(a.id, app.id, "review role requests"), edge(app.id, auth.id, "identity / sign-in"), edge(app.id, ai.id, "validated AI requests"), edge(app.id, db.id, "authorized records"),
  ]);
}

// 2. UML use cases: actors outside the EduNexa system boundary.
{
  const ns = boxes([
    ["Student", 30, 110, 115, 85, "actor", colors.blue], ["Teacher", 30, 340, 115, 85, "actor", colors.blue], ["Parent", 1135, 160, 115, 85, "actor", colors.blue], ["Admin", 1135, 410, 115, 85, "actor", colors.blue],
    ["EduNexa", 185, 25, 900, 575, "system", colors.canvas],
    ["View courses", 265, 95, 180, 60, "state", colors.white], ["Complete lessons", 510, 95, 180, 60, "state", colors.white], ["Attempt quizzes", 755, 95, 180, 60, "state", colors.white],
    ["Submit assignments", 265, 205, 180, 60, "state", colors.white], ["Ask AI tutor", 510, 205, 180, 60, "state", colors.white], ["View heatmap and recommendations", 755, 205, 230, 60, "state", colors.white],
    ["Manage courses and lessons", 265, 335, 220, 60, "state", colors.amber], ["Create / publish quizzes", 545, 335, 220, 60, "state", colors.amber], ["Review student progress", 810, 335, 220, 60, "state", colors.amber],
    ["View linked-child progress", 490, 455, 230, 60, "state", colors.green], ["Review role requests", 800, 455, 210, 60, "state", colors.green],
  ]);
  const [student, teacher, parent, admin, system, ...usecases] = ns;
  const cells = ns.map((n) => n.cell);
  cells.push(edge(student.id, usecases[0].id), edge(student.id, usecases[1].id), edge(student.id, usecases[2].id), edge(student.id, usecases[3].id), edge(student.id, usecases[4].id), edge(student.id, usecases[5].id));
  cells.push(edge(teacher.id, usecases[6].id), edge(teacher.id, usecases[7].id), edge(teacher.id, usecases[8].id), edge(parent.id, usecases[9].id), edge(admin.id, usecases[10].id));
  writeDiagram("02-use-cases.drawio", "Use Cases", 1280, 660, cells);
}

function activity(filename, title, steps, width = 1000, startX = 390) {
  const cells = [];
  const nodes = [];
  let y = 30;
  for (const step of steps) {
    const [label, type = "task", fill = colors.white, x = startX] = step;
    const shape = type === "start" ? "start" : type === "decision" ? "decision" : type === "end" ? "start" : "rounded";
    const n = node(label, x, y, type === "decision" ? 190 : 240, type === "decision" ? 90 : 58, shape, fill);
    nodes.push({ ...n, type }); cells.push(n.cell); y += type === "decision" ? 125 : 88;
  }
  for (let i = 0; i < nodes.length - 1; i++) cells.push(edge(nodes[i].id, nodes[i + 1].id));
  writeDiagram(filename, title, width, y + 30, cells);
}

function activityGraph(filename, title, nodes, edges, width, height) {
  const graphNodes = new Map();
  const cells = [];
  for (const [key, label, x, y, shape = "rounded", fill = colors.white] of nodes) {
    const n = node(label, x, y, shape === "decision" ? 190 : 230, shape === "decision" ? 90 : 58, shape, fill);
    graphNodes.set(key, n);
    cells.push(n.cell);
  }
  for (const [from, to, label = "", style = ""] of edges) cells.push(edge(graphNodes.get(from).id, graphNodes.get(to).id, label, style));
  writeDiagram(filename, title, width, height, cells);
}

// 3. Student lesson workflow.
activityGraph("03-student-learning-activity.drawio", "Student Learning Activity", [
  ["start","Start",430,20,"start",colors.green],["login","Sign in and open dashboard",410,110],["course","Select an enrolled course",410,200],["study","Open and study a lesson",410,290],["request","Request lesson completion",410,380],["verify","Server checks enrollment and lesson",410,470,"rounded",colors.blue],["allowed","Access valid?",430,560,"decision",colors.amber],["denied","No: deny request and reveal no lesson data",50,700,"rounded",colors.red],["deniedEnd","End",110,820,"start",colors.red],["existing","Already completed?",430,700,"decision",colors.amber],["repeat","Yes: show completion; add no event",50,860,"rounded",colors.green],["create","No: transactionally save completion and one activity event",750,860,"rounded",colors.green],["aggregate","Update course progress, heatmap, and recommendations",410,990,"rounded",colors.blue],["display","Display updated learning insights",410,1080,"rounded",colors.green],["end","End",480,1170,"start",colors.green],
], [["start","login"],["login","course"],["course","study"],["study","request"],["request","verify"],["verify","allowed"],["allowed","denied","No"],["denied","deniedEnd"],["allowed","existing","Yes"],["existing","repeat","Yes"],["existing","create","No"],["repeat","aggregate"],["create","aggregate"],["aggregate","display"],["display","end"]], 1120, 1280);

// 4. AI quiz draft workflow.
activityGraph("04-ai-quiz-generation-activity.drawio", "AI Quiz Generation", [
  ["start","Teacher selects quiz generation",430,20,"start",colors.green],["input","Enter course, topic, difficulty, count, and material",410,110],["validate","Server validates request and teacher ownership",410,200,"rounded",colors.blue],["auth","Authorized and valid?",430,290,"decision",colors.amber],["correct","No: display error; teacher corrects input",40,440,"rounded",colors.red],["ai","Yes: request structured draft from Gemini",750,440],["parse","Validate JSON, question count, options, and keys",750,530,"rounded",colors.blue],["valid","Valid response?",770,620,"decision",colors.amber],["retry","No: explain failure; retry request or edit manually; save nothing",40,780,"rounded",colors.red],["draft","Yes: show editable, unapproved draft",750,780,"rounded",colors.green],["review","Teacher reviews and edits questions",750,870],["save","Teacher approves and saves quiz draft",750,960,"rounded",colors.green],["publish","Publish now?",770,1050,"decision",colors.amber],["published","Yes: publish for enrolled students",870,1190,"rounded",colors.green],["saved","No: keep as draft",500,1190,"rounded",colors.amber],["end","End",710,1320,"start",colors.green],
], [["start","input"],["input","validate"],["validate","auth"],["auth","correct","No"],["correct","end"],["auth","ai","Yes"],["ai","parse"],["parse","valid"],["valid","retry","No"],["retry","ai","Retry"],["valid","draft","Yes"],["draft","review"],["review","save"],["save","publish"],["publish","published","Yes"],["publish","saved","No"],["published","end"],["saved","end"]], 1120, 1420);

// 5. Quiz attempt workflow.
activityGraph("05-quiz-attempt-activity.drawio", "Quiz Attempt", [
  ["start","Student opens a published quiz",430,20,"start",colors.green],["check","Check role, enrollment, publish state, and prior attempt",410,110,"rounded",colors.blue],["eligible","Eligible to attempt?",430,200,"decision",colors.amber],["deny","No: show unavailable/already-submitted status",50,360,"rounded",colors.red],["denyEnd","End",110,460,"start",colors.red],["show","Yes: show questions without answer keys",750,360],["answer","Student answers and submits",750,450],["valid","Validate completeness and selected indexes",750,540,"rounded",colors.blue],["good","Submission valid?",770,630,"decision",colors.amber],["error","No: return validation error; allow correction",50,790,"rounded",colors.red],["score","Yes: calculate score from stored answer keys",750,790,"rounded",colors.blue],["save","Transactionally persist attempt, answers, and activity",750,880,"rounded",colors.green],["update","Refresh authorized analytics and recommendations",750,970,"rounded",colors.blue],["result","Display score and permitted explanations",750,1060,"rounded",colors.green],["end","End",820,1150,"start",colors.green],
], [["start","check"],["check","eligible"],["eligible","deny","No"],["deny","denyEnd"],["eligible","show","Yes"],["show","answer"],["answer","valid"],["valid","good"],["good","error","No"],["error","show","Correct and resubmit"],["good","score","Yes"],["score","save"],["save","update"],["update","result"],["result","end"]], 1120, 1240);

// 6. Parent monitoring workflow.
activityGraph("06-parent-monitoring-activity.drawio", "Parent Monitoring", [
  ["start","Parent opens dashboard",430,20,"start",colors.green],["load","Load parent-child relationships for signed-in account",410,110,"rounded",colors.blue],["select","Select a linked child",410,200],["verify","Verify relationship at server boundary",410,290,"rounded",colors.blue],["valid","Relationship valid?",430,380,"decision",colors.amber],["deny","No: deny access; return no learner data",50,540,"rounded",colors.red],["denyEnd","End",110,640,"start",colors.red],["query","Yes: retrieve only authorized lessons, assessments, and events",750,540],["aggregate","Aggregate progress and activity summaries",750,630,"rounded",colors.blue],["display","Display linked child's progress and heatmap",750,720,"rounded",colors.green],["end","End",820,810,"start",colors.green],
], [["start","load"],["load","select"],["select","verify"],["verify","valid"],["valid","deny","No"],["deny","denyEnd"],["valid","query","Yes"],["query","aggregate"],["aggregate","display"],["display","end"]], 1120, 930);

function sequence(filename, title, participants, messages, width = 1300) {
  const cells = [];
  const xs = participants.map((_, index) => 40 + index * Math.floor((width - 100) / participants.length));
  const lifelines = participants.map((label, index) => node(label, xs[index], 25, 150, 54, "rounded", colors.amber));
  lifelines.forEach((p, i) => {
    cells.push(p.cell);
    const id = `n${idCounter++}`;
    cells.push(`<mxCell id="${id}" value="" style="shape=line;dashed=1;strokeColor=${colors.line};" vertex="1" parent="1"><mxGeometry x="${xs[i] + 75}" y="80" width="0" height="${messages.length * 55 + 20}" as="geometry"/></mxCell>`);
  });
  let y = 110;
  for (const [from, to, label] of messages) {
    cells.push(`<mxCell id="e${idCounter++}" value="${xml(label)}" style="edgeStyle=none;html=0;strokeColor=${colors.ink};endArrow=block;endFill=1;fontSize=12;labelBackgroundColor=${colors.white};" edge="1" parent="1" source="${lifelines[from].id}" target="${lifelines[to].id}"><mxGeometry relative="1" y="${y}" as="geometry"><Array as="points"><mxPoint x="${xs[from] + 75}" y="${y}"/><mxPoint x="${xs[to] + 75}" y="${y}"/></Array></mxGeometry></mxCell>`);
    y += 55;
  }
  writeDiagram(filename, title, width, y + 70, cells);
}

// 7-10. Sequence diagrams.
sequence("07-authentication-sequence.drawio", "Authentication Sequence", ["User", "Login UI", "Next.js server", "Auth.js", "Provider", "Prisma / DB", "Session / redirect"], [
  [0,1,"submit credentials or choose Google"],[1,2,"sign-in request"],[2,3,"validate callback and configuration"],[3,4,"alt: Credentials verify password / Google OAuth redirect and callback"],[4,3,"provider identity or verified OAuth result"],[3,5,"load/link account and user"],[5,3,"user and role"],[3,6,"issue session"],[6,0,"role-aware redirect"],
], 1500);
sequence("08-ai-quiz-generation-sequence.drawio", "AI Quiz Generation Sequence", ["Teacher", "Generation UI", "Route handler", "Auth and validation", "Gemini", "Prisma DB"], [
  [0,1,"enter topic and constraints"],[1,2,"POST generation request"],[2,3,"verify teacher and validate limits"],[3,4,"request structured draft"],[4,3,"JSON response or provider error"],[3,2,"validate fields and question count"],[2,5,"save only after teacher approval"],[5,2,"saved quiz id"],[2,1,"draft / error result"],[1,0,"review, edit, retry, or publish"],
], 1350);
sequence("09-quiz-submission-analytics-sequence.drawio", "Quiz Submission and Analytics", ["Student", "Quiz UI", "Attempt route", "Authorization", "Scoring", "PostgreSQL", "Activity / analytics", "Dashboards"], [
  [0,1,"answer and submit"],[1,2,"POST selected options"],[2,3,"verify session, enrollment, quiz state"],[3,2,"authorized"],[2,5,"load answer keys and persist transaction"],[5,4,"questions and commit result"],[4,5,"server-calculated score"],[5,6,"record quiz activity"],[6,7,"refresh scoped aggregates"],[7,0,"show result and insights"],
], 1600);
sequence("10-parent-progress-sequence.drawio", "Parent Progress Retrieval", ["Parent", "Parent dashboard", "Server", "Relationship check", "PostgreSQL", "Analytics"], [
  [0,1,"select linked child"],[1,2,"request child summary"],[2,3,"verify parent-child relation"],[3,4,"query only linked learner records"],[4,5,"authorized records"],[5,2,"aggregate lesson/quiz/activity evidence"],[2,1,"summary or access denied"],[1,0,"render scoped view"],
], 1350);

// 11. Conceptual domain class diagram; Recommendation is a derived DTO, not a stored model.
{
  const ns = boxes([
    ["User\nid, email, role", 30, 35, 165, 80, "system", colors.blue], ["Course\nid, title, subject, joinCode", 280, 35, 190, 90, "system", colors.amber],
    ["Enrollment\nstudentId, courseId", 65, 210, 180, 78, "system", colors.white], ["CourseModule\nid, title, position", 300, 210, 180, 78, "system", colors.white], ["Lesson\nid, title, content, position", 535, 210, 205, 85, "system", colors.amber],
    ["LessonCompletion\nlessonId, studentId, completedAt", 535, 365, 205, 90, "system", colors.white], ["LearningActivity\ntype, occurredAt, courseId", 785, 365, 200, 90, "system", colors.green],
    ["Quiz\nid, title, status", 780, 35, 180, 80, "system", colors.amber], ["QuizQuestion\nprompt, options, key, topic", 1000, 170, 190, 95, "system", colors.white],
    ["QuizAttempt\nscore, submittedAt", 780, 210, 180, 80, "system", colors.white], ["QuizAnswer\nselected option, correctness", 1000, 330, 190, 80, "system", colors.white],
    ["Assignment\ntitle, instructions, dueAt", 280, 390, 190, 80, "system", colors.amber], ["AssignmentSubmission\nresponse, grade, feedback", 280, 530, 190, 90, "system", colors.white],
    ["ParentChild\nparentId, studentId", 30, 390, 180, 80, "system", colors.green], ["Recommendation\nDerived DTO; not stored", 785, 530, 200, 80, "system", colors.blue],
  ]);
  const [user,course,enrollment,mod,lesson,completion,activity,quiz,question,attempt,answer,assignment,submission,parent,reco] = ns;
  const e = [edge(user.id,course.id,"teaches"),edge(user.id,enrollment.id,"student 1"),edge(course.id,enrollment.id,"many"),edge(course.id,mod.id,"1 to many"),edge(mod.id,lesson.id,"1 to many"),edge(user.id,completion.id,"completes"),edge(lesson.id,completion.id,"one per student"),edge(lesson.id,activity.id,"records"),edge(course.id,quiz.id,"contains"),edge(quiz.id,question.id,"1 to many"),edge(quiz.id,attempt.id,"1 to many"),edge(user.id,attempt.id,"student"),edge(attempt.id,answer.id,"1 to many"),edge(question.id,answer.id,"answered question"),edge(course.id,assignment.id,"contains"),edge(assignment.id,submission.id,"1 to many"),edge(user.id,submission.id,"student"),edge(user.id,parent.id,"parent / child"),edge(activity.id,reco.id,"evidence"),edge(attempt.id,reco.id,"evidence")];
  writeDiagram("11-domain-class.drawio", "Domain Class Diagram", 1240, 680, [...ns.map((n)=>n.cell),...e]);
}

// 12. Quiz states reflect the persisted DRAFT/PUBLISHED enum only.
{
  const ns = boxes([["Start",40,120,90,60,"start",colors.green],["Draft",210,120,160,70,"state",colors.amber],["Published",480,120,180,70,"state",colors.green],["End",800,120,90,60,"start",colors.green],["Review/edit happens in the teacher UI; no separate persisted review state.",225,260,410,60,"rounded",colors.canvas],["Close/archive state is not implemented.",690,270,250,60,"rounded",colors.red]]);
  writeDiagram("12-quiz-lifecycle-state.drawio","Quiz Lifecycle State Machine",1000,400,[...ns.map(n=>n.cell),edge(ns[0].id,ns[1].id),edge(ns[1].id,ns[1].id,"edit"),edge(ns[1].id,ns[2].id,"teacher publishes"),edge(ns[2].id,ns[3].id,"current lifecycle end"),edge(ns[1].id,ns[4].id,"draft review"),edge(ns[2].id,ns[5].id,"future work","dashed=1;")]);
}

// 13. Quiz answering is transient in the browser; submission is persisted/evaluated.
{
  const ns = boxes([["Not started",40,120,150,70,"state",colors.canvas],["Answering\ntransient UI state",260,120,190,85,"state",colors.amber],["Submitted",530,120,160,70,"state",colors.blue],["Evaluated",790,120,160,70,"state",colors.green],["Failed request: no successful attempt shown; student may retry if eligible.",320,280,360,70,"rounded",colors.red]]);
  writeDiagram("13-attempt-lifecycle-state.drawio","Quiz Attempt Lifecycle",1020,430,[...ns.map(n=>n.cell),edge(ns[0].id,ns[1].id,"open quiz"),edge(ns[1].id,ns[1].id,"select answers"),edge(ns[1].id,ns[2].id,"submit"),edge(ns[2].id,ns[3].id,"server score and transaction"),edge(ns[1].id,ns[4].id,"validation / provider failure")]);
}

// 14. Components and dependencies.
{
  const ns = boxes([
    ["Browser UI\nrole pages and forms",40,180,180,90,"system",colors.blue], ["Next.js server\nroute handlers + server components",300,180,210,100,"system",colors.amber],
    ["Auth.js\nidentity + session",300,40,200,75,"system",colors.white], ["Authorization checks\nrole + ownership + relationship",560,180,220,90,"system",colors.white],
    ["Course / lesson service",850,40,185,75,"system",colors.white], ["Assessment service",850,150,185,75,"system",colors.white], ["Activity + analytics",850,260,185,75,"system",colors.green],
    ["Recommendation rules",850,370,185,75,"system",colors.blue], ["AI integration",560,380,210,75,"system",colors.amber], ["Prisma data access",1110,210,180,80,"system",colors.white],
    ["PostgreSQL",1110,350,180,80,"store",colors.green], ["Google OAuth",40,40,180,75,"rounded",colors.blue], ["Gemini API",560,500,210,75,"rounded",colors.blue],
  ]);
  const [ui,server,auth,checks,course,assessment,analytics,reco,ai,prisma,db,google,gemini]=ns;
  const e=[edge(ui.id,server.id),edge(server.id,auth.id),edge(auth.id,google.id),edge(server.id,checks.id),edge(checks.id,course.id),edge(checks.id,assessment.id),edge(course.id,prisma.id),edge(assessment.id,prisma.id),edge(analytics.id,prisma.id),edge(prisma.id,db.id),edge(assessment.id,analytics.id),edge(analytics.id,reco.id),edge(server.id,ai.id),edge(ai.id,gemini.id)];
  writeDiagram("14-component.drawio","Component Diagram",1340,640,[...ns.map(n=>n.cell),...e]);
}

// 15. Intended development deployment; no production host is claimed as verified.
{
  const ns=boxes([["Student / Teacher / Parent / Admin browser",40,190,210,100,"system",colors.blue],["Next.js App Router\nlocal dev or target host\nproduction status unverified",360,150,280,150,"system",colors.amber],["Auth.js + Prisma adapter",730,40,230,90,"system",colors.white],["PostgreSQL database\nlocal or managed",730,200,230,100,"store",colors.green],["Google OAuth provider",1080,40,210,90,"rounded",colors.blue],["Gemini API (optional)",1080,250,210,90,"rounded",colors.blue],["SMTP provider (email flows)",360,390,280,90,"rounded",colors.blue]]);
  writeDiagram("15-deployment.drawio","Deployment Diagram",1340,550,[...ns.map(n=>n.cell),edge(ns[0].id,ns[1].id,"HTTPS / browser requests"),edge(ns[1].id,ns[2].id,"sessions"),edge(ns[2].id,ns[3].id,"Prisma over TLS where configured"),edge(ns[2].id,ns[4].id,"OAuth callback"),edge(ns[1].id,ns[5].id,"server-side AI call"),edge(ns[1].id,ns[6].id,"verification / reset email")]);
}

// 16. Level 0 DFD.
{
  const ns=boxes([["Student",30,170,150,75,"actor",colors.blue],["Teacher",30,310,150,75,"actor",colors.blue],["Parent",1040,170,150,75,"actor",colors.blue],["Admin",1040,310,150,75,"actor",colors.blue],["EduNexa\nrole-aware LMS",440,210,320,170,"process",colors.amber],["PostgreSQL",450,470,300,90,"store",colors.green],["Google / Gemini\nexternal providers",440,40,320,90,"rounded",colors.blue]]);
  writeDiagram("16-dfd-level-0.drawio","Data Flow Diagram Level 0",1230,620,[...ns.map(n=>n.cell),edge(ns[0].id,ns[4].id,"learning requests and submissions"),edge(ns[4].id,ns[0].id,"lessons, results, recommendations"),edge(ns[1].id,ns[4].id,"course and assessment content"),edge(ns[4].id,ns[1].id,"student analytics"),edge(ns[2].id,ns[4].id,"linked-child progress request"),edge(ns[4].id,ns[2].id,"authorized progress summary"),edge(ns[3].id,ns[4].id,"role administration"),edge(ns[4].id,ns[3].id,"administrative records"),edge(ns[4].id,ns[5].id,"persist and retrieve records"),edge(ns[4].id,ns[6].id,"OAuth and AI requests")]);
}

// 17. Level 1 DFD with processes and data stores.
{
  const ns=boxes([["Users",20,70,120,70,"actor",colors.blue],["1. Identity and roles",210,60,190,80,"process",colors.amber],["2. Courses and lessons",450,60,210,80,"process",colors.amber],["3. Assessments",710,60,190,80,"process",colors.amber],["4. AI assistance",950,60,190,80,"process",colors.amber],["5. Activity tracking",210,260,190,80,"process",colors.green],["6. Analytics and recommendations",470,260,240,90,"process",colors.green],["7. Parent monitoring",790,260,210,80,"process",colors.blue],["Identity / role store",20,450,180,70,"store",colors.white],["Course / enrollment / lesson store",250,450,220,80,"store",colors.white],["Quiz / assignment store",540,450,200,80,"store",colors.white],["Activity events",810,450,180,70,"store",colors.white],["Google / Gemini",1040,260,170,80,"rounded",colors.blue],["ParentChild links",1040,450,170,70,"store",colors.white]]);
  const e=[edge(ns[0].id,ns[1].id),edge(ns[1].id,ns[8].id),edge(ns[1].id,ns[2].id),edge(ns[2].id,ns[9].id),edge(ns[2].id,ns[5].id,"lesson completion"),edge(ns[3].id,ns[10].id),edge(ns[3].id,ns[5].id,"quiz submission"),edge(ns[4].id,ns[12].id),edge(ns[5].id,ns[11].id),edge(ns[11].id,ns[6].id),edge(ns[10].id,ns[6].id),edge(ns[9].id,ns[6].id),edge(ns[6].id,ns[7].id,"scoped insights"),edge(ns[13].id,ns[7].id,"verified relationship"),edge(ns[0].id,ns[7].id,"parent request")];
  writeDiagram("17-dfd-level-1.drawio","Data Flow Diagram Level 1",1240,590,[...ns.map(n=>n.cell),...e]);
}

// 18. Persistence ER diagram derived from the Prisma models. Auth tables omitted for readability.
{
  const ns=boxes([
    ["User\nPK id\nemail, role",30,40,160,95,"system",colors.blue], ["Course\nPK id\nFK teacherId\ntitle, joinCode\narchivedAt?",290,40,180,125,"system",colors.amber],
    ["Enrollment\nPK/FK studentId\nPK/FK courseId",35,225,175,85,"system",colors.white], ["CourseModule\nPK id\nFK courseId\nposition",300,230,180,100,"system",colors.white],
    ["Lesson\nPK id\nFK moduleId\ntitle, content",540,230,180,100,"system",colors.amber], ["LessonCompletion\nPK/FK lessonId\nPK/FK studentId\ncompletedAt",540,405,195,105,"system",colors.white],
    ["Quiz\nPK id\nFK courseId, teacherId\nstatus",800,40,185,105,"system",colors.amber], ["QuizQuestion\nPK id\nFK quizId\noptions JSON, key, topic",1040,40,195,110,"system",colors.white],
    ["QuizAttempt\nPK id\nFK quizId, studentId\nscore, submittedAt",800,230,195,110,"system",colors.white], ["QuizAnswer\nPK id\nFK attemptId, questionId\nselected index, isCorrect",1040,230,200,110,"system",colors.white],
    ["Assignment\nPK id\nFK courseId, teacherId\ndueAt",290,420,180,95,"system",colors.amber], ["AssignmentSubmission\nPK id\nFK assignmentId, studentId\nresponse, grade, feedback",290,575,210,105,"system",colors.white],
    ["ParentChild\nPK/FK parentId\nPK/FK studentId",30,430,190,90,"system",colors.green], ["LearningActivity\nPK id\nFK studentId, courseId?\nFK quizId?, lessonId?\nFK assignmentId?\ntype, occurredAt",800,430,220,140,"system",colors.green],
  ]);
  const [user,course,enrollment,mod,lesson,completion,quiz,question,attempt,answer,assignment,submission,parent,activity]=ns;
  const e=[edge(user.id,course.id,"teacher 1 : courses *"),edge(user.id,enrollment.id,"student 1 : enrollments *"),edge(course.id,enrollment.id,"course 1 : enrollments *"),edge(course.id,mod.id,"1 : *"),edge(mod.id,lesson.id,"1 : *"),edge(lesson.id,completion.id,"1 : *"),edge(user.id,completion.id,"1 : *"),edge(course.id,quiz.id,"1 : *"),edge(quiz.id,question.id,"1 : *"),edge(quiz.id,attempt.id,"1 : *"),edge(user.id,attempt.id,"1 : *"),edge(attempt.id,answer.id,"1 : *"),edge(question.id,answer.id,"1 : *"),edge(course.id,assignment.id,"1 : *"),edge(assignment.id,submission.id,"1 : *"),edge(user.id,submission.id,"1 : *"),edge(user.id,parent.id,"parent / child"),edge(user.id,activity.id,"1 : *"),edge(lesson.id,activity.id,"optional source"),edge(quiz.id,activity.id,"optional source"),edge(assignment.id,activity.id,"optional source"),edge(course.id,activity.id,"optional source")];
  writeDiagram("18-database-er.drawio","Database ER Diagram",1280,740,[...ns.map(n=>n.cell),...e]);
}

// 19. Cross-stakeholder swimlane for the implemented learning lifecycle.
{
  const lanes = [
    node("Teacher",20,20,250,820,"system",colors.canvas,"verticalAlign=top;"),
    node("Student",300,20,250,820,"system",colors.canvas,"verticalAlign=top;"),
    node("EduNexa system",580,20,300,820,"system",colors.canvas,"verticalAlign=top;"),
    node("Parent",910,20,250,820,"system",colors.canvas,"verticalAlign=top;"),
  ];
  const cells=[...lanes.map((lane)=>lane.cell)];
  const actions=[
    node("Create course, modules, lessons",45,110,200,70,"rounded",colors.amber),
    node("Enroll using teacher's join code",325,110,200,70,"rounded",colors.blue),
    node("Check role and enrollment",615,110,230,70,"rounded",colors.blue),
    node("Study lesson content",325,260,200,65,"rounded",colors.white),
    node("Complete lesson",325,360,200,65,"rounded",colors.amber),
    node("Save one completion and activity event",615,360,230,75,"rounded",colors.green),
    node("Update course progress, heatmap, and recommendations",615,500,230,85,"rounded",colors.green),
    node("Review progress and next steps",325,650,200,65,"rounded",colors.blue),
    node("Review course-scoped insights",45,650,200,65,"rounded",colors.white),
    node("View progress for linked child",935,500,200,70,"rounded",colors.white),
  ];
  cells.push(...actions.map((action)=>action.cell));
  const [teacherCreate,studentEnroll,authorize,study,complete,record,update,studentReview,teacherReview,parentReview]=actions;
  cells.push(edge(teacherCreate.id,authorize.id,"course content"),edge(studentEnroll.id,authorize.id,"enrollment request"),edge(authorize.id,study.id,"authorized lesson"),edge(study.id,complete.id),edge(complete.id,record.id),edge(record.id,update.id),edge(update.id,studentReview.id,"own progress"),edge(update.id,teacherReview.id,"owned-course students"),edge(update.id,parentReview.id,"verified ParentChild only"));
  writeDiagram("19-learning-stakeholder-swimlane.drawio","Learning Lifecycle Swimlane",1200,900,cells);
}

console.log(`Wrote ${fs.readdirSync(output).filter((name) => name.endsWith(".drawio")).length} editable diagrams to ${output}`);

/* ==========================================================================
   MANARA APP LOGIC - Core Controller
   ========================================================================= */

// --- Global Application State ---
const DEFAULT_STATE = {
    // Step 1: Cover Page
    projectTitle: "",
    teamMembers: "",
    academicIds: "",
    deliveryDate: "",
    startDate: "",
    implementationCountry: "",

    // Step 2: Summary & Rationale
    projDesc: "",
    projProblems: "",
    projImportance: "",
    projTargetBrief: "",
    projMeansBrief: "",
    projFruitsBrief: "",
    reasonsSelf: "",
    reasonsDivine: "",
    reasonsFactual: "",
    reasonsSharia: "",
    reasonsFeasibility: "",

    // Step 3: Project Content Details
    projVision: "",
    projMission: "",
    projValues: "",
    projTargetDetailed: "",
    projDuration: "",
    projGoals: "",
    projPhasesTimeline: "",
    projCurrentState: "",

    // Step 4: Work Plan & Implementation
    implPhases: "",
    implWorkplan: "",
    opStratGoal: "",
    opInitiative: "",
    opOwner: "",
    opTimeline: "",
    milestones: [
        { goal: "دراسة وتحديد المتطلبات التقنية للمشروع", means: "عقد جلسات عصف ذهني وتحليل مقارن", owner: "مسؤول التقنية", timeline: "الأسبوع الأول", requirements: "اشتراك إنترنت وجهاز حاسب" },
        { goal: "بناء واجهة المستخدم وتطوير النموذج الأولي", means: "كتابة الأكواد والتصميم التجريبي", owner: "فريق المطورين", timeline: "الشهر الأول", requirements: "بيئة تطوير جاهزة" }
    ],
    mgmtLeadership: "",
    mgmtOrganization: "",
    mgmtMonitoring: "",
    mgmtTasksClarity: "",

    // Step 5: Similar Projects & Requirements
    similarProjects: "",
    similarStrengths: "",
    similarWeaknesses: "",
    similarValueAdd: "",
    reqInItself: "",
    reqPersonal: "",
    reqPersonalGap: "",
    execReqMaterial: "",
    execReqOperational: "",
    execReqTeam: "",
    execReqOther: "",
    execReqGapFill: "",

    // Step 6: Risks, Review & Conclusion
    obstacles: [
        { obstacle: "صعوبة التفرغ التام لدى بعض أعضاء الفريق", solution: "تقسيم المهام لوظائف صغيرة مستقلة ومرنة مع متابعة نصف أسبوعية" },
        { obstacle: "تأخر الحصول على الدعم التقني أو الاستشارات المطلوبة", solution: "توفير بدائل استشارية وقائمة تواصل احتياطية مع مهندسين خبراء" }
    ],
    reviewMethod: "",
    reviewKpis: "",
    reviewDevelopment: "",
    appendixContent: "",
    conclusionText: ""
};

let appState = JSON.parse(JSON.stringify(DEFAULT_STATE));
let currentStep = 1;
const TOTAL_STEPS = 6;

// --- Logger Helper ---
const log = {
    info: (msg, data = "") => console.log(`[MANARA-INFO] ${msg}`, data),
    error: (msg, err = "") => console.error(`[MANARA-ERROR] ${msg}`, err)
};

// --- DOM Initialisation ---
document.addEventListener("DOMContentLoaded", () => {
    if (!document.getElementById("wizard-form")) return;
    log.info("Initializing app components...");
    try {
        loadSavedDraft();
        bindEvents();
        setupInteractiveTables();
        updateWizardUI();
        renderPreview();
        setupKeyboardShortcuts();
    } catch (e) {
        log.error("Failed to initialize Manara Application", e);
    }
});

// --- Event Bindings ---
function bindEvents() {
    // Stepper buttons
    const btnNext = document.getElementById("btn-next");
    const btnPrev = document.getElementById("btn-prev");
    
    if (btnNext) btnNext.addEventListener("click", navigateNext);
    if (btnPrev) btnPrev.addEventListener("click", navigatePrev);

    // Dynamic Step Indicators
    document.querySelectorAll(".step-indicator").forEach(el => {
        el.addEventListener("click", (e) => {
            const step = parseInt(e.target.getAttribute("data-step"));
            if (step >= 1 && step <= TOTAL_STEPS) {
                currentStep = step;
                updateWizardUI();
            }
        });
    });

    // Inputs binding for instant preview
    const formInputs = document.querySelectorAll("#wizard-form input, #wizard-form textarea");
    formInputs.forEach(input => {
        input.addEventListener("input", (e) => {
            const id = e.target.id;
            const stateKey = kebabToCamel(id);
            if (stateKey in appState) {
                appState[stateKey] = e.target.value;
                renderPreview();
                autoSaveDraft();
            }
        });
    });

    // Control Buttons
    document.getElementById("btn-demo").addEventListener("click", loadDemoData);
    document.getElementById("btn-export-json").addEventListener("click", exportDraftJSON);
    document.getElementById("btn-export-md").addEventListener("click", exportMarkdown);
    document.getElementById("btn-print").addEventListener("click", () => window.print());
    
    // File Import trigger
    const fileImport = document.getElementById("file-import");
    fileImport.addEventListener("change", importDraftJSON);
}

// --- Dynamic Row Management for Tables ---
function setupInteractiveTables() {
    // Milestones Row management
    const btnAddMilestone = document.getElementById("btn-add-milestone");
    if (btnAddMilestone) {
        btnAddMilestone.addEventListener("click", () => {
            appState.milestones.push({ goal: "", means: "", owner: "", timeline: "", requirements: "" });
            renderMilestonesTableInput();
            renderPreview();
            autoSaveDraft();
        });
    }

    // Obstacles Row management
    const btnAddObstacle = document.getElementById("btn-add-obstacle");
    if (btnAddObstacle) {
        btnAddObstacle.addEventListener("click", () => {
            appState.obstacles.push({ obstacle: "", solution: "" });
            renderObstaclesTableInput();
            renderPreview();
            autoSaveDraft();
        });
    }
}

// --- Navigation Logic ---
function navigateNext() {
    if (currentStep < TOTAL_STEPS) {
        currentStep++;
        updateWizardUI();
    } else {
        // Trigger system print if at the end as a guide
        window.print();
    }
}

function navigatePrev() {
    if (currentStep > 1) {
        currentStep--;
        updateWizardUI();
    }
}

function updateWizardUI() {
    // Hide all steps
    document.querySelectorAll(".wizard-step").forEach(el => el.classList.remove("active"));
    
    // Show active step
    const activeStepEl = document.querySelector(`.wizard-step[data-step="${currentStep}"]`);
    if (activeStepEl) {
        activeStepEl.classList.add("active");
        activeStepEl.scrollTop = 0;
    }

    // Scroll wizard pane to top
    const wizardPane = document.querySelector(".wizard-pane");
    if (wizardPane) wizardPane.scrollTop = 0;

    // Update Progress bar width
    const progressBar = document.getElementById("progress-bar");
    if (progressBar) {
        progressBar.style.width = `${(currentStep / TOTAL_STEPS) * 100}%`;
    }

    // Update indicators class
    document.querySelectorAll(".step-indicator").forEach(el => {
        const stepNum = parseInt(el.getAttribute("data-step"));
        el.classList.remove("active", "completed");
        if (stepNum === currentStep) {
            el.classList.add("active");
        } else if (stepNum < currentStep) {
            el.classList.add("completed");
        }
    });

    // Toggle navigation buttons visibility
    const btnPrev = document.getElementById("btn-prev");
    const btnNext = document.getElementById("btn-next");

    if (btnPrev) btnPrev.style.display = currentStep === 1 ? "none" : "block";
    if (btnNext) {
        btnNext.textContent = currentStep === TOTAL_STEPS ? "🖨️ طباعة المستند" : "التالي";
    }
}

// --- State and Input Syncer ---
function syncStateToInputs() {
    for (const key in appState) {
        const id = camelToKebab(key);
        const el = document.getElementById(id);
        if (el && el.tagName !== "TABLE") {
            el.value = appState[key] || "";
        }
    }
    // Render dynamic tables separately
    renderMilestonesTableInput();
    renderObstaclesTableInput();
}

// Render inputs in wizard panel for Milestones table
function renderMilestonesTableInput() {
    const tbody = document.querySelector("#tbl-milestones tbody");
    if (!tbody) return;
    tbody.innerHTML = "";

    appState.milestones.forEach((item, index) => {
        const tr = document.createElement("tr");
        tr.innerHTML = `
            <td><input type="text" class="form-control val-milestone-goal" data-index="${index}" value="${escapeHtml(item.goal)}" placeholder="مثال: الهدف.."></td>
            <td><input type="text" class="form-control val-milestone-means" data-index="${index}" value="${escapeHtml(item.means)}" placeholder="الوسيلة.."></td>
            <td><input type="text" class="form-control val-milestone-owner" data-index="${index}" value="${escapeHtml(item.owner)}" placeholder="المنفذ.."></td>
            <td><input type="text" class="form-control val-milestone-timeline" data-index="${index}" value="${escapeHtml(item.timeline)}" placeholder="الزمن.."></td>
            <td><input type="text" class="form-control val-milestone-reqs" data-index="${index}" value="${escapeHtml(item.requirements)}" placeholder="متطلبات.."></td>
            <td><button type="button" class="btn btn-danger btn-sm btn-del-milestone" data-index="${index}" style="padding: 3px 6px;">❌</button></td>
        `;
        tbody.appendChild(tr);
    });

    // Bind events for tables
    document.querySelectorAll(".val-milestone-goal").forEach(el => el.addEventListener("input", updateMilestoneField));
    document.querySelectorAll(".val-milestone-means").forEach(el => el.addEventListener("input", updateMilestoneField));
    document.querySelectorAll(".val-milestone-owner").forEach(el => el.addEventListener("input", updateMilestoneField));
    document.querySelectorAll(".val-milestone-timeline").forEach(el => el.addEventListener("input", updateMilestoneField));
    document.querySelectorAll(".val-milestone-reqs").forEach(el => el.addEventListener("input", updateMilestoneField));
    
    document.querySelectorAll(".btn-del-milestone").forEach(el => {
        el.addEventListener("click", (e) => {
            const index = parseInt(e.target.getAttribute("data-index"));
            appState.milestones.splice(index, 1);
            renderMilestonesTableInput();
            renderPreview();
            autoSaveDraft();
        });
    });
}

function updateMilestoneField(e) {
    const index = parseInt(e.target.getAttribute("data-index"));
    const value = e.target.value;
    
    if (e.target.classList.contains("val-milestone-goal")) appState.milestones[index].goal = value;
    if (e.target.classList.contains("val-milestone-means")) appState.milestones[index].means = value;
    if (e.target.classList.contains("val-milestone-owner")) appState.milestones[index].owner = value;
    if (e.target.classList.contains("val-milestone-timeline")) appState.milestones[index].timeline = value;
    if (e.target.classList.contains("val-milestone-reqs")) appState.milestones[index].requirements = value;

    renderPreview();
    autoSaveDraft();
}

// Render inputs in wizard panel for Obstacles table
function renderObstaclesTableInput() {
    const tbody = document.querySelector("#tbl-obstacles tbody");
    if (!tbody) return;
    tbody.innerHTML = "";

    appState.obstacles.forEach((item, index) => {
        const tr = document.createElement("tr");
        tr.innerHTML = `
            <td><input type="text" class="form-control val-obstacle-name" data-index="${index}" value="${escapeHtml(item.obstacle)}" placeholder="العائق المتوقع.."></td>
            <td><input type="text" class="form-control val-obstacle-solution" data-index="${index}" value="${escapeHtml(item.solution)}" placeholder="الحل المقترح.."></td>
            <td><button type="button" class="btn btn-danger btn-sm btn-del-obstacle" data-index="${index}" style="padding: 3px 6px;">❌</button></td>
        `;
        tbody.appendChild(tr);
    });

    document.querySelectorAll(".val-obstacle-name").forEach(el => el.addEventListener("input", updateObstacleField));
    document.querySelectorAll(".val-obstacle-solution").forEach(el => el.addEventListener("input", updateObstacleField));
    
    document.querySelectorAll(".btn-del-obstacle").forEach(el => {
        el.addEventListener("click", (e) => {
            const index = parseInt(e.target.getAttribute("data-index"));
            appState.obstacles.splice(index, 1);
            renderObstaclesTableInput();
            renderPreview();
            autoSaveDraft();
        });
    });
}

function updateObstacleField(e) {
    const index = parseInt(e.target.getAttribute("data-index"));
    const value = e.target.value;

    if (e.target.classList.contains("val-obstacle-name")) appState.obstacles[index].obstacle = value;
    if (e.target.classList.contains("val-obstacle-solution")) appState.obstacles[index].solution = value;

    renderPreview();
    autoSaveDraft();
}

// --- Live Preview Render ---
function renderPreview() {
    log.info("Rendering preview canvas...");
    
    // Step 1: Cover Metadata
    setPreviewText("pv-title", appState.projectTitle || "عنوان مقترح المشروع المبتكر");
    
    // Team Members
    const membersList = document.getElementById("pv-members");
    if (membersList) {
        membersList.innerHTML = "";
        const members = appState.teamMembers ? appState.teamMembers.split("\n") : ["اسم الطالب الأول", "اسم الطالب الثاني"];
        members.forEach(member => {
            if (member.trim()) {
                const li = document.createElement("li");
                li.textContent = member.trim();
                membersList.appendChild(li);
            }
        });
    }

    // Academic IDs
    const academicList = document.getElementById("pv-academic-ids");
    if (academicList) {
        academicList.innerHTML = "";
        const ids = appState.academicIds ? appState.academicIds.split("\n") : ["000000000", "000000000"];
        ids.forEach(id => {
            if (id.trim()) {
                const li = document.createElement("li");
                li.textContent = id.trim();
                academicList.appendChild(li);
            }
        });
    }

    setPreviewText("pv-delivery-date", appState.deliveryDate || "--");
    setPreviewText("pv-start-date", appState.startDate || "--");
    setPreviewText("pv-implementation-country", appState.implementationCountry || "--");

    // Step 2: Summary & Thagr
    setPreviewText("pv-desc", appState.projDesc || "الوصف الإجمالي للمشروع وفكرته الأساسية سيظهر هنا بالتفصيل فور ملئه في الجانب الأيمن.");
    setPreviewText("pv-problems", appState.projProblems || "--");
    setPreviewText("pv-importance", appState.projImportance || "--");
    setPreviewText("pv-target-brief", appState.projTargetBrief || "--");
    setPreviewText("pv-means-brief", appState.projMeansBrief || "--");
    setPreviewText("pv-fruits-brief", appState.projFruitsBrief || "--");
    
    setPreviewText("pv-reasons-self", appState.reasonsSelf || "--");
    setPreviewText("pv-reasons-divine", appState.reasonsDivine || "--");
    setPreviewText("pv-reasons-factual", appState.reasonsFactual || "--");
    setPreviewText("pv-reasons-sharia", appState.reasonsSharia || "--");
    setPreviewText("pv-reasons-feasibility", appState.reasonsFeasibility || "--");

    // Step 3: Content Definition
    setPreviewText("pv-vision", appState.projVision || "--");
    setPreviewText("pv-mission", appState.projMission || "--");
    setPreviewText("pv-values", appState.projValues || "--");
    setPreviewText("pv-target-detailed", appState.projTargetDetailed || "--");
    setPreviewText("pv-duration", appState.projDuration || "--");

    // Detailed Goals bullet list
    const goalsList = document.getElementById("pv-goals");
    if (goalsList) {
        goalsList.innerHTML = "";
        const goals = appState.projGoals ? appState.projGoals.split("\n") : ["الهدف التفصيلي الأول يوضع هنا.", "الهدف التفصيلي الثاني."];
        goals.forEach(goal => {
            if (goal.trim()) {
                const li = document.createElement("li");
                li.textContent = goal.trim();
                goalsList.appendChild(li);
            }
        });
    }

    setPreviewText("pv-phases-timeline", appState.projPhasesTimeline || "--");
    setPreviewText("pv-current-state", appState.projCurrentState || "--");

    // Step 4: Work Plan & Implementation Tables
    setPreviewText("pv-impl-phases", appState.implPhases || "--");
    setPreviewText("pv-impl-workplan", appState.implWorkplan || "--");
    setPreviewText("pv-op-strat-goal", appState.opStratGoal || "--");
    setPreviewText("pv-op-initiative", appState.opInitiative || "--");
    setPreviewText("pv-op-owner", appState.opOwner || "--");
    setPreviewText("pv-op-timeline", appState.opTimeline || "--");

    // Milestones Print table
    const pvMilestonesTable = document.querySelector("#pv-tbl-milestones tbody");
    if (pvMilestonesTable) {
        pvMilestonesTable.innerHTML = "";
        const activeMilestones = appState.milestones.filter(m => m.goal || m.means || m.owner);
        if (activeMilestones.length === 0) {
            pvMilestonesTable.innerHTML = `<tr><td colspan="5" style="text-align: center; color: #9ca3af;">لا توجد أهداف مرحلية مدخلة حتى الآن.</td></tr>`;
        } else {
            activeMilestones.forEach(m => {
                const tr = document.createElement("tr");
                tr.innerHTML = `
                    <td><strong>${escapeHtml(m.goal || "--")}</strong></td>
                    <td>${escapeHtml(m.means || "--")}</td>
                    <td>${escapeHtml(m.owner || "--")}</td>
                    <td>${escapeHtml(m.timeline || "--")}</td>
                    <td>${escapeHtml(m.requirements || "--")}</td>
                `;
                pvMilestonesTable.appendChild(tr);
            });
        }
    }

    setPreviewText("pv-mgmt-leadership", appState.mgmtLeadership || "--");
    setPreviewText("pv-mgmt-organization", appState.mgmtOrganization || "--");
    setPreviewText("pv-mgmt-monitoring", appState.mgmtMonitoring || "--");
    setPreviewText("pv-mgmt-tasks-clarity", appState.mgmtTasksClarity || "--");

    // Step 5: Similar Projects & Requirements
    setPreviewText("pv-similar-projects", appState.similarProjects || "--");
    setPreviewText("pv-similar-strengths", appState.similarStrengths || "--");
    setPreviewText("pv-similar-weaknesses", appState.similarWeaknesses || "--");
    setPreviewText("pv-similar-value-add", appState.similarValueAdd || "--");
    
    setPreviewText("pv-req-in-itself", appState.reqInItself || "--");
    setPreviewText("pv-req-personal", appState.reqPersonal || "--");
    setPreviewText("pv-req-personal-gap", appState.reqPersonalGap || "--");

    setPreviewText("pv-exec-req-material", appState.execReqMaterial || "--");
    setPreviewText("pv-exec-req-operational", appState.execReqOperational || "--");
    setPreviewText("pv-exec-req-team", appState.execReqTeam || "--");
    setPreviewText("pv-exec-req-other", appState.execReqOther || "--");
    setPreviewText("pv-exec-req-gap-fill", appState.execReqGapFill || "--");

    // Step 6: Risks, Review & Conclusion
    const pvObstaclesTable = document.querySelector("#pv-tbl-obstacles tbody");
    if (pvObstaclesTable) {
        pvObstaclesTable.innerHTML = "";
        const activeObstacles = appState.obstacles.filter(o => o.obstacle || o.solution);
        if (activeObstacles.length === 0) {
            pvObstaclesTable.innerHTML = `<tr><td colspan="2" style="text-align: center; color: #9ca3af;">لا توجد عوائق متوقعة مدخلة.</td></tr>`;
        } else {
            activeObstacles.forEach(o => {
                const tr = document.createElement("tr");
                tr.innerHTML = `
                    <td><strong>${escapeHtml(o.obstacle || "--")}</strong></td>
                    <td>${escapeHtml(o.solution || "--")}</td>
                `;
                pvObstaclesTable.appendChild(tr);
            });
        }
    }

    setPreviewText("pv-review-method", appState.reviewMethod || "--");
    setPreviewText("pv-review-kpis", appState.reviewKpis || "--");
    setPreviewText("pv-review-development", appState.reviewDevelopment || "--");

    // Appendix Toggle & Fill
    const appendixArea = document.getElementById("pv-appendix-area");
    const appendixContent = document.getElementById("pv-appendix-content");
    if (appendixArea && appendixContent) {
        if (appState.appendixContent && appState.appendixContent.trim()) {
            appendixArea.style.display = "block";
            appendixContent.textContent = appState.appendixContent;
        } else {
            appendixArea.style.display = "none";
        }
    }

    setPreviewText("pv-conclusion", appState.conclusionText || "الرجاء كتابة الخاتمة لتظهر هنا كإغلاق رسمي لمشروعكم الريادي.");
}

function setPreviewText(id, val) {
    const el = document.getElementById(id);
    if (el) el.textContent = val;
}

// --- Import & Export Handlers ---
function exportDraftJSON() {
    try {
        const jsonString = JSON.stringify(appState, null, 4);
        const blob = new Blob([jsonString], { type: "application/json" });
        const url = URL.createObjectURL(blob);
        
        const a = document.createElement("a");
        a.href = url;
        a.download = `مسودة_مشروع_${appState.projectTitle || "غير_معنون"}.json`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        log.info("Project draft exported successfully as JSON.");
    } catch (e) {
        log.error("Failed to export JSON draft", e);
        alert("حدث خطأ أثناء تصدير الملف، يرجى المحاولة لاحقاً.");
    }
}

function importDraftJSON(e) {
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = function(evt) {
        try {
            const data = JSON.parse(evt.target.result);
            // Verify structure lightly
            if (data && typeof data === "object") {
                appState = Object.assign(JSON.parse(JSON.stringify(DEFAULT_STATE)), data);
                syncStateToInputs();
                renderPreview();
                autoSaveDraft();
                alert("تم استيراد مسودة المشروع بنجاح!");
            } else {
                alert("بنية الملف غير صالحة.");
            }
        } catch (err) {
            log.error("Error reading JSON file", err);
            alert("فشل قراءة الملف. يرجى التأكد من اختيار ملف JSON صحيح.");
        }
    };
    reader.readAsText(file);
}

function exportMarkdown() {
    try {
        let md = `# بسم الله الرحمن الرحيم\n\n`;
        md += `## صفحة الغلاف\n\n`;
        md += `* **عنوان المشروع:** ${appState.projectTitle || "بدون عنوان"}\n`;
        md += `* **الأعضاء:**\n${appState.teamMembers.split("\n").map(m => `  - ${m}`).join("\n")}\n`;
        md += `* **الرقم الأكاديمي:**\n${appState.academicIds.split("\n").map(id => `  - ${id}`).join("\n")}\n`;
        md += `* **تاريخ التسليم:** ${appState.deliveryDate || "غير محدد"}\n`;
        md += `* **تاريخ البدء:** ${appState.startDate || "غير محدد"}\n`;
        md += `* **بلد التنفيذ:** ${appState.implementationCountry || "غير محدد"}\n\n`;

        md += `## ملخص المشروع\n\n`;
        md += `### الوصف الإجمالي للمشروع وفكرته:\n${appState.projDesc || "بلا وصف"}\n\n`;
        md += `* **المشكلات المعالجة:** ${appState.projProblems || "بلا تفاصيل"}\n`;
        md += `* **أهميته:** ${appState.projImportance || "بلا تفاصيل"}\n`;
        md += `* **الفئة المستهدفة:** ${appState.projTargetBrief || "غير محدد"}\n`;
        md += `* **الوسيلة المتبعة:** ${appState.projMeansBrief || "غير محدد"}\n`;
        md += `* **الثمرات المتوقعة:** ${appState.projFruitsBrief || "بلا تفاصيل"}\n\n`;

        md += `## أسباب اختيار الثغر\n\n`;
        md += `1. **الأسباب الذاتية:** ${appState.reasonsSelf || "بلا تفاصيل"}\n`;
        md += `2. **الفرص المعينة (بفضل الله):** ${appState.reasonsDivine || "بلا تفاصيل"}\n`;
        md += `3. **الأسباب الموضوعية المتصلة بالثغر:**\n`;
        md += `   * *من جهة الواقع:* ${appState.reasonsFactual || "بلا تفاصيل"}\n`;
        md += `   * *من جهة الشرع:* ${appState.reasonsSharia || "بلا تفاصيل"}\n`;
        md += `4. **قابلية التنفيذ:** ${appState.reasonsFeasibility || "بلا تفاصيل"}\n\n`;

        md += `## التعريف بمحتوى المشروع\n\n`;
        md += `### وصف المشروع تفصيلاً:\n`;
        md += `* **الرؤية:** ${appState.projVision || "بلا تفاصيل"}\n`;
        md += `* **الرسالة:** ${appState.projMission || "بلا تفاصيل"}\n`;
        md += `* **القيم الحاكمة:** ${appState.projValues || "بلا تفاصيل"}\n`;
        md += `* **الفئة المستهدفة بالتفصيل:** ${appState.projTargetDetailed || "بلا تفاصيل"}\n`;
        md += `* **المدة:** ${appState.projDuration || "غير محدد"}\n`;
        md += `* **الأهداف:**\n${appState.projGoals.split("\n").map(g => `  - ${g}`).join("\n")}\n`;
        md += `* **مدة التنفيذ (المرحلية وبعيدة الأمد):** ${appState.projPhasesTimeline || "بلا تفاصيل"}\n`;
        md += `* **الشكل الحالي للمشروع:** ${appState.projCurrentState || "بلا تفاصيل"}\n\n`;

        md += `## الخطة والتنفيذ\n\n`;
        md += `### مراحل التنفيذ:\n${appState.implPhases || "بلا تفاصيل"}\n\n`;
        md += `### خطة العمل وبيان الآليات:\n${appState.implWorkplan || "بلا تفاصيل"}\n\n`;
        md += `### الخطة التشغيلية:\n\n`;
        md += `| الهدف الاستراتيجي | ${appState.opStratGoal || "--"} |\n`;
        md += `|---|---|\n`;
        md += `| البرنامج المبادرة | ${appState.opInitiative || "--"} |\n`;
        md += `| المسؤول عن البرنامج | ${appState.opOwner || "--"} |\n`;
        md += `| زمن التنفيذ | ${appState.opTimeline || "--"} |\n\n`;

        md += `#### الأهداف التشغيلية والمرحلية:\n\n`;
        md += `| الأهداف المرحلية | الوسائل | المسؤول عن التنفيذ | زمن التنفيذ | متطلبات التنفيذ |\n`;
        md += `|---|---|---|---|---|\n`;
        appState.milestones.forEach(m => {
            md += `| ${m.goal || "--"} | ${m.means || "--"} | ${m.owner || "--"} | ${m.timeline || "--"} | ${m.requirements || "--"} |\n`;
        });
        md += `\n`;

        md += `### الهيكل التنظيمي والرقابي:\n`;
        md += `* **القيادة:** ${appState.mgmtLeadership || "بلا تفاصيل"}\n`;
        md += `* **التنظيم:** ${appState.mgmtOrganization || "بلا تفاصيل"}\n`;
        md += `* **الرقابة:** ${appState.mgmtMonitoring || "بلا تفاصيل"}\n`;
        md += `* **توضيح المهام والمسؤوليات:** ${appState.mgmtTasksClarity || "بلا تفاصيل"}\n\n`;

        md += `## الإخوة المشابهون\n\n`;
        md += `* **مشاريع مشابهة:** ${appState.similarProjects || "بلا تفاصيل"}\n`;
        md += `* **نقاط القوة لديهم:** ${appState.similarStrengths || "بلا تفاصيل"}\n`;
        md += `* **نقاط الضعف لديهم:** ${appState.similarWeaknesses || "بلا تفاصيل"}\n`;
        md += `* **القيمة المضافة للمشروع:** ${appState.similarValueAdd || "بلا تفاصيل"}\n\n`;

        md += `## متطلبات المشروع\n\n`;
        md += `* **المشروع في ذاته:** ${appState.reqInItself || "بلا تفاصيل"}\n`;
        md += `* **المتطلبات الشخصية:** ${appState.reqPersonal || "بلا تفاصيل"}\n`;
        md += `* **كيفية سد المتطلبات الناقصة:** ${appState.reqPersonalGap || "بلا تفاصيل"}\n\n`;

        md += `## متطلبات تنفيذ المشروع\n\n`;
        md += `* **متطلبات مادية:** ${appState.execReqMaterial || "بلا تفاصيل"}\n`;
        md += `* **متطلبات عملية:** ${appState.execReqOperational || "بلا تفاصيل"}\n`;
        md += `* **فريق العمل:** ${appState.execReqTeam || "بلا تفاصيل"}\n`;
        md += `* **أخرى:** ${appState.execReqOther || "بلا تفاصيل"}\n`;
        md += `* **كيفية سد متطلبات التنفيذ:** ${appState.execReqGapFill || "بلا تفاصيل"}\n\n`;

        md += `## العوائق المتوقعة وحلولها\n\n`;
        md += `| العائق المتوقع | الحل المقترح / البديل |\n`;
        md += `|---|---|\n`;
        appState.obstacles.forEach(o => {
            md += `| ${o.obstacle || "--"} | ${o.solution || "--"} |\n`;
        });
        md += `\n`;

        md += `## المراجعة والتحسين\n\n`;
        md += `${appState.reviewMethod || "بلا تفاصيل"}\n\n`;
        md += `* **أهم المؤشرات KPIs:** ${appState.reviewKpis || "غير محدد"}\n`;
        md += `* **خطة التطوير والتحسين:** ${appState.reviewDevelopment || "غير محدد"}\n\n`;

        if (appState.appendixContent) {
            md += `## الملحق\n\n${appState.appendixContent}\n\n`;
        }

        md += `## الخاتمة\n\n${appState.conclusionText || "خاتمة المشروع."}\n`;

        const blob = new Blob([md], { type: "text/markdown" });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = `تقرير_مشروع_${appState.projectTitle || "غير_معنون"}.md`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        log.info("Markdown report exported successfully.");
    } catch (e) {
        log.error("Failed to export Markdown document", e);
    }
}

// --- Draft Cache & Local Storage Helpers ---
function autoSaveDraft() {
    try {
        localStorage.setItem("manara_draft_state", JSON.stringify(appState));
        const statusEl = document.getElementById("preview-status");
        if (statusEl) {
            statusEl.classList.remove("saving");
            statusEl.textContent = "✓ حفظ " + new Date().toLocaleTimeString('ar-SA', {hour: '2-digit', minute:'2-digit'});
            statusEl.style.color = "#10b981";
        }
    } catch (e) {
        log.error("Failed to execute autosave to LocalStorage", e);
    }
}

function loadSavedDraft() {
    try {
        const saved = localStorage.getItem("manara_draft_state");
        if (saved) {
            appState = Object.assign(JSON.parse(JSON.stringify(DEFAULT_STATE)), JSON.parse(saved));
            syncStateToInputs();
            log.info("Restored draft from LocalStorage successfully.");
        } else {
            // Fill initial placeholders in wizard inputs
            syncStateToInputs();
        }
    } catch (e) {
        log.error("Autosave draft restoration failed", e);
    }
}

// --- Demo Data Auto-Filler ---
function loadDemoData() {
    if (!confirm("هل أنت متأكد من رغبتك في تحميل البيانات التجريبية؟ سيؤدي ذلك إلى استبدال البيانات الحالية.")) {
        return;
    }

    log.info("Loading demonstration data...");

    appState = {
        // Step 1: Cover Page
        projectTitle: "بناء منصة 'نظام التقييم الذكي' لحلقات تحفيظ القرآن الكريم",
        teamMembers: "عبد الله بن أحمد بن خالد\nمحمد بن عبد الرحمن بن علي\nسليمان بن خالد بن محمد",
        academicIds: "442098231\n442099182\n442097364",
        deliveryDate: "25 ذو الحجة 1447 هـ",
        startDate: "01 محرم 1448 هـ",
        implementationCountry: "المملكة العربية السعودية - منطقة الرياض",

        // Step 2: Summary & Rationale
        projDesc: "مشروع تقني مبارك يهدف إلى بناء منصة ويب وتطبيق جوال تفاعلي لأتمتة عمليات المتابعة والتقييم والاختبارات في حلقات تحفيظ القرآن الكريم بالجمعيات الخيرية، مما يستبدل الدفاتر الورقية التقليدية بنظام سحابي ذكي يقيس الحفظ والتجويد ويوفر تقارير تفصيلية لأولياء الأمور والإداريين.",
        projProblems: "تشتت التقارير الورقية وضياعها، صعوبة تتبع أولياء الأمور لمستوى أبنائهم لحظياً، الجهد الإداري المضاعف في حصر إحصائيات الحفظ والمراجعة للمجمعات القرآنية.",
        projImportance: "يسهم في رفع كفاءة الحلقات بنسبة 40%، يزيد من التفاعل والربط بين البيت والحلقة، ويدعم اتخاذ القرار الإداري بناءً على مؤشرات أداء دقيقة.",
        projTargetBrief: "حلقات تحفيظ القرآن الكريم (معلمين، طلاب، أولياء أمور، وإداريين).",
        projMeansBrief: "بناء تطبيق ويب وتطبيق جوال خفيف وسريع ومتجاوب.",
        projFruitsBrief: "أتمتة كاملة للحلقات، إصدار تقارير فورية، تقليل الهدر الورقي، تحفيز الطلاب بنظام النقاط والأوسمة الرقمية.",
        
        reasonsSelf: "الخبرة البرمجية الجيدة لأعضاء الفريق في تطوير تطبيقات الويب، والشغف الكبير بخدمة كتاب الله وتسهيل تعليمه.",
        reasonsDivine: "توفر مصادر مفتوحة للتطوير، ترحيب الجمعية الخيرية بالمنطقة بتجربة المنصة وتقديم التغذية الراجعة مجاناً.",
        reasonsFactual: "الطلب المتزايد من إدارات الحلقات على حلول تقنية تسهل عملهم، وتذمر المعلمين من الأعباء الورقية المستهلكة لوقت التسميع الفعلي.",
        reasonsSharia: "المساهمة في فرض الكفاية لتعليم القرآن الكريم كما في الحديث الشريف (خيركم من تعلم القرآن وعلمه)، والتعاون على البر والتقوى.",
        reasonsFeasibility: "بساطة المكونات البرمجية المطلوبة للنموذج الأولي وتواجد البنية الأساسية لدى الجمعيات (أجهزة ذكية وإنترنت).",

        // Step 3: Project Content Details
        projVision: "أن تكون المنصة هي الخيار الأول والمعتمد لإدارة الحلقات القرآنية في العالم الإسلامي بحلول عام 1450 هـ.",
        projMission: "تقديم حلول تقنية مبتكرة، سهلة وميسرة تخدم قطاع التعليم القرآني وتدعم جودة الأداء التعليمي والتربوي للحلقات.",
        projValues: "الإخلاص، الجودة والإتقان، الأمانة والموثوقية، الابتكار المستمر.",
        projTargetDetailed: "1. معلمو الحلقات (أكثر من 150 معلماً بالمنطقة).\n2. الطلاب (قرابة 2000 طالب).\n3. أولياء الأمور (الآباء والأمهات لمتابعة التقدم).\n4. إدارة الجمعية الخيرية لتحفيظ القرآن.",
        projDuration: "6 أشهر للتصميم والتطوير والإطلاق التجريبي.",
        projGoals: "1. تصميم واجهة مستخدم سهلة الاستخدام للمعلمين والطلاب خلال شهرين.\n2. بناء لوحة تحكم إدارية شاملة للجمعية لاستخراج الإحصائيات في دقيقة واحدة.\n3. تفعيل الحفظ الذاتي عبر تخزين البيانات محلياً عند انقطاع الإنترنت.\n4. إطلاق التطبيق تجريبياً في 5 حلقات متميزة لقياس الأثر وتجويد الأداء.",
        projPhasesTimeline: "مرحلة التخطيط والتحليل (شهر)، مرحلة التطوير والبرمجة (3 أشهر)، مرحلة التشغيل التجريبي والتقييم (شهران).",
        projCurrentState: "تم إعداد وثيقة المتطلبات وهيكلة قاعدة البيانات ورسم الشاشات الأولية للمنصة.",

        // Step 4: Work Plan & Implementation
        implPhases: "المرحلة الأولى: هندسة المتطلبات وتهيئة بيئة العمل.\nالمرحلة الثانية: واجهات وتصميم تجربة المستخدم (UI/UX).\nالمرحلة الثالثة: تطوير البنية الخلفية وقاعدة البيانات.\nالمرحلة الرابعة: اختبار النظام وتدريب المعلمين.\nالمرحلة الخامسة: الإطلاق وتعميم الاستخدام.",
        implWorkplan: "توزيع المهام بأسلوب Agile، عقد اجتماع أسبوعي للمتابعة، استخدام منصة GitHub لإدارة الأكواد وTrello لتتبع المهام وتوثيق الإنجاز.",
        opStratGoal: "تحسين وتحديث العملية التعليمية للحلقات القرآنية بالمنطقة عبر التقنية.",
        opInitiative: "مبادرة أتمتة الحلقات (تطوير نظام التقييم الذكي)",
        opOwner: "فريق تطوير مشروع منارة",
        opTimeline: "النصف الأول من العام المالي 2026م",
        milestones: [
            { goal: "تصميم شاشات واجهة المستخدم UI/UX وتجربتها", means: "استخدام أداة Figma وعقد ورشة نقاش مع معلمي الحلقات", owner: "محمد عبد الرحمن (المصمم)", timeline: "نهاية الشهر الأول", requirements: "اشتراك فيقما" },
            { goal: "بناء البنية التحتية وقاعدة البيانات السحابية", means: "برمجة الجداول وربطها بنظام مصادقة آمن", owner: "عبد الله أحمد (المطور الخلفي)", timeline: "نهاية الشهر الثالث", requirements: "سيرفر تجريبي واستضافة" },
            { goal: "إطلاق واجهة إدخال الدرجات ومتابعة الطلاب", means: "ربط الشاشات الأمامية بالخلفية واختبار المدخلات", owner: "سليمان خالد (مطور الواجهة)", timeline: "نهاية الشهر الرابع", requirements: "بيئة اختبار وتدريب" },
            { goal: "التدريب الميداني والتقييم والتحسين المستمر", means: "إقامة ورشة تدريبية للمعلمين المختارين وجمع الملاحظات", owner: "كامل أعضاء الفريق بالتنسيق مع المشرف الميداني", timeline: "الشهر الخامس والسادس", requirements: "مقر الجمعية ومذكرة دليل الاستخدام" }
        ],
        mgmtLeadership: "إدارة تشاركية، حيث يقود عبد الله أحمد الجانب التقني، ويتولى محمد عبد الرحمن التنسيق الميداني والاتصال بالجهة المستفيدة.",
        mgmtOrganization: "عبر منصة Slack للتواصل الداخلي اليومي، وتنظيم ملفات المشروع على Google Drive لتسهيل تبادل الوثائق.",
        mgmtMonitoring: "مقارنة المنجز الفعلي أسبوعياً مع خطة غانت المقررة، والتحقق من عدم وجود تراجع في جودة الأكواد (Code Review) عبر GitHub.",
        mgmtTasksClarity: "يتم تسليم المهام في شكل تذاكر عمل واضحة بمهل زمنية لا تتجاوز 5 أيام لكل مهمة لضمان استمرار التدفق.",

        // Step 5: Similar Projects & Requirements
        similarProjects: "تطبيق (مقرأة) وتطبيق (سمّع لي) لإدارة الجمعيات القرآنية.",
        similarStrengths: "الانتشار الجغرافي الواسع وتوفر دعم مالي كبير للبنية التحتية.",
        similarWeaknesses: "صعوبة الاستخدام للمعلمين كبار السن، بطء النظام عند الاستخدام الكثيف، وعدم دعم العمل دون إنترنت.",
        similarValueAdd: "توفير واجهة مستخدم مبسطة جداً بزرين فقط للتسميع والمراجعة، دعم كامل للعمل دون اتصال بالإنترنت مع المزامنة التلقائية اللاحقة، ونظام تحفيز ذكي للطلاب.",
        
        reqInItself: "قاعدة بيانات مستقرة، واجهة إدخال سريعة، نظام حماية قوي للمعلومات الشخصية للطلاب وعائلاتهم.",
        reqPersonal: "مهارات ممتازة في برمجة JavaScript وتطوير تطبيقات الويب، وفهم أساليب وتقنيات تحفيظ القرآن.",
        reqPersonalGap: "الالتحاق بدورة مكثفة في أساليب التخزين المحلي للمتصفح (PWA/IndexedDB)، واستشارة خبراء تربويين في معايير قياس الأداء للحفظ.",
        
        execReqMaterial: "حواسب شخصية للفريق، سيرفر سحابي تجريبي (Firebase/Supabase)، واشتراك في متجر التطبيقات.",
        execReqOperational: "خطاب دعم من إدارة الكلية للجمعية الخيرية لتسهيل الدخول والمتابعة الميدانية للحلقات.",
        execReqTeam: "3 مطورين ومصممين (أعضاء الفريق) مع إمكانية الاستعانة بـ 2 من معلمي الحلقات كفريق اختبار وقبول.",
        execReqOther: "لا يوجد متطلبات استثنائية أخرى.",
        execReqGapFill: "الاعتماد على الباقات المجانية للخدمات السحابية في المرحلة التجريبية، والتنسيق الرسمي مع الجمعية لتغطية رسوم المتاجر.",

        // Step 6: Risks, Review & Conclusion
        obstacles: [
            { obstacle: "مقاومة بعض المعلمين للتحول الرقمي وتفضيلهم للورق", solution: "تبسيط الشاشات لأقصى درجة، وإقامة ورشة عمل ترفيهية لشرح فوائد التقنية لهم وللطلاب." },
            { obstacle: "انقطاع الإنترنت المفاجئ في بعض مساجد الحلقات", solution: "دعم ميزة العمل دون اتصال بشكل كامل (Offline-first) ومزامنة الدرجات فور توفر الشبكة." },
            { obstacle: "ضيق وقت الطلاب وأعضاء الفريق أثناء الاختبارات الجامعية", solution: "تكثيف العمل في الإجازات ووضع هامش أمان (Buffer) لمدة أسبوعين في الجدول الزمني لمراعاة فترة الاختبارات." }
        ],
        reviewMethod: "تتم مراجعة المخرجات بنهاية كل مرحلة، وجمع التغذية الراجعة من المعلمين أسبوعياً خلال فترة التشغيل التجريبي.",
        reviewKpis: "1. نسبة المعلمين النشطين يومياً بالمنصة (المستهدف > 85%).\n2. سرعة رصد التقييم اليومي للطالب الواحد (المستهدف < 15 ثانية).\n3. نسبة رضا أولياء الأمور عن جودة المتابعة (المستهدف > 90%).",
        reviewDevelopment: "تصنيف ملاحظات المستخدمين إلى (حرجة، تحسينية، إضافية مستقبلاً)، وجدولة إصلاح الملاحظات الحرجة فوراً في تحديثات أسبوعية سريعة.",
        appendixContent: "رابط نموذج فيقما الأولي: figma.com/proto/manara-hufaz\nرابط المستودع البرمجي للمشروع: github.com/manara-dev/smart-quran-system",
        conclusionText: "وختاماً، فإن هذا المشروع يمثل لبنة حقيقية في سد ثغر تقنية التعليم القرآني والتربوي، مستثمراً مهاراتنا العلمية والبرمجية في خدمة المجتمع والجمعيات الخيرية. نأمل أن يحظى هذا المقترح بموافقة ودعم إدارة الجمعية والمشرفين للمضي قدماً في تنفيذه على أرض الواقع بمشيئة الله وتوفيقه. والحمد لله رب العالمين."
    };

    syncStateToInputs();
    renderPreview();
    autoSaveDraft();
    
    // Jump to first step to show changes
    currentStep = 1;
    updateWizardUI();
}

// --- Keyboard Shortcuts ---
function setupKeyboardShortcuts() {
    document.addEventListener("keydown", (e) => {
        if ((e.ctrlKey || e.metaKey) && e.key === "s") {
            e.preventDefault();
            exportDraftJSON();
        }
    });
}

// --- Helper Utilities ---
function kebabToCamel(str) {
    return str.replace(/-./g, x => x[1].toUpperCase());
}

function camelToKebab(str) {
    return str.replace(/[A-Z]/g, letter => `-${letter.toLowerCase()}`);
}

function escapeHtml(text) {
    if (typeof text !== "string") return text;
    return text
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#039;");
}

const abFileInput=document.getElementById("abFileInput");
const abDropzone=document.getElementById("abDropzone");
const abPreviewWrap=document.getElementById("abPreviewWrap");
const abAnalyzeBtn=document.getElementById("abAnalyzeBtn");
const abCropSelect=document.getElementById("abCropSelect");
const abResultCard=document.getElementById("abResultCard");
const abHistoryList=document.getElementById("abHistoryList");
let abSelectedFile=null;

if(abDropzone&&abFileInput){
    abDropzone.addEventListener("click",()=>abFileInput.click());
    abFileInput.addEventListener("change",()=>{
        const file=abFileInput.files[0];
        if(!file)return;
        if(!["image/jpeg","image/png","image/webp"].includes(file.type)||file.size>4*1024*1024){
            alert("Choose a JPEG, PNG, or WebP image under 4 MB.");abFileInput.value="";return;
        }
        abSelectedFile=file;abAnalyzeBtn.disabled=false;
        const reader=new FileReader();
        reader.onload=()=>{
            const img=document.createElement("img");img.alt="Selected crop photo";img.src=reader.result;
            abPreviewWrap.replaceChildren(img);
        };
        reader.readAsDataURL(file);
    });
}
const SEVERITY_LABELS={none:"✅ Healthy",low:"🟡 Low Severity",medium:"🟠 Medium Severity",high:"🔴 High Severity"};\nfunction aiLabel(key,fallback){return window.AgerCultI18n?.translate(key)||fallback;}
function safeText(v,fallback=""){return typeof v==="string"?v:fallback;}
function safeList(v){return Array.isArray(v)?v.filter(x=>typeof x==="string").slice(0,20):[];}
function el(tag,cls,txt){const n=document.createElement(tag);if(cls)n.className=cls;n.textContent=txt;return n;}
function appendList(parent,values){
    const items=safeList(values);
    if(!items.length){parent.appendChild(el("p","ab-empty",aiLabel("noneNoted","None noted.")));return;}
    const ul=document.createElement("ul");items.forEach(x=>ul.appendChild(el("li","",x)));parent.appendChild(ul);
}
function normalizeDiagnosis(input){
    const d=input&&typeof input==="object"?input:{};
    return {
        diagnosis:safeText(d.diagnosis,"No diagnosis provided."),
        severity:["none","low","medium","high"].includes(d.severity)?d.severity:"none",
        confidence:Number.isFinite(Number(d.confidence))?Math.max(0,Math.min(100,Number(d.confidence))):0,
        symptoms:safeList(d.symptoms),organicTreatment:safeList(d.organicTreatment),
        chemicalTreatment:safeList(d.chemicalTreatment),prevention:safeList(d.prevention),notes:safeText(d.notes)
    };
}
function renderDiagnosisCard(raw,thumbnail){
    const d=normalizeDiagnosis(raw);abResultCard.replaceChildren();abResultCard.style.display="block";
    const header=el("div","ab-result-header","");
    if(typeof thumbnail==="string"&&/^data:image\/(jpeg|png|webp);base64,/.test(thumbnail)){
        const img=document.createElement("img");img.src=thumbnail;img.alt="Scanned crop photo";header.appendChild(img);
    }
    const summary=document.createElement("div");
    summary.append(el("h3","",d.diagnosis),el("span","ab-severity",(d.severity==="none"?"✅ ":"🟡 ")+aiLabel(({none:"healthy",low:"lowSeverity",medium:"mediumSeverity",high:"highSeverity"})[d.severity],SEVERITY_LABELS[d.severity])),el("span","ab-confidence",`Confidence: ${d.confidence}%`));
    header.appendChild(summary);abResultCard.appendChild(header);
    [[aiLabel("symptoms","Symptoms"),d.symptoms],[aiLabel("organicTreatment","Organic Treatment"),d.organicTreatment],[aiLabel("chemicalTreatment","Chemical Treatment"),d.chemicalTreatment],[aiLabel("prevention","Prevention"),d.prevention]].forEach(([heading,items])=>{
        abResultCard.appendChild(el("h4","",heading));appendList(abResultCard,items);
    });
    if(d.notes)abResultCard.appendChild(el("p","ab-notes",d.notes));
}
if(abAnalyzeBtn){
    abAnalyzeBtn.addEventListener("click",async()=>{
        if(!abSelectedFile)return;
        abAnalyzeBtn.disabled=true;abAnalyzeBtn.textContent=aiLabel("analyzing","Analyzing...");
        const formData=new FormData();formData.append("image",abSelectedFile);formData.append("crop",abCropSelect?abCropSelect.value:"");formData.append("language",window.AgerCultI18n?.getLanguage()||"en-IN");
        try{
            const response=await apiFetch("/api/agerbot/scan",{method:"POST",body:formData});
            const data=await response.json().catch(()=>({}));
            if(!response.ok){
                if(data.code==="NO_GEMINI_KEY")document.getElementById("abGeminiWarning").style.display="block";
                else alert(data.message||"Analysis failed");
                return;
            }
            renderDiagnosisCard(data.scan.diagnosis,data.scan.thumbnail);loadAgerbotHistory();
        }catch(err){console.error(err);alert("Analysis failed");}
        finally{abAnalyzeBtn.disabled=false;abAnalyzeBtn.textContent="Analyze Photo";}
    });
}
async function loadAgerbotHistory(){
    if(!abHistoryList)return;
    try{
        const {ok,data}=await apiJson("/api/agerbot/history");if(!ok)return;
        abHistoryList.replaceChildren();
        if(!Array.isArray(data.scans)||!data.scans.length){abHistoryList.appendChild(el("p","ab-empty","No scans yet."));return;}
        data.scans.forEach(scan=>{
            const item=el("div","ab-history-item","");
            if(typeof scan.thumbnail==="string"&&/^data:image\/(jpeg|png|webp);base64,/.test(scan.thumbnail)){
                const img=document.createElement("img");img.src=scan.thumbnail;img.alt="Scan thumbnail";item.appendChild(img);
            }
            const details=document.createElement("div"),d=normalizeDiagnosis(scan.diagnosis);
            details.append(el("strong","",d.diagnosis),el("span","",SEVERITY_LABELS[d.severity]),el("small","",new Date(scan.created_at).toLocaleString()));
            item.appendChild(details);abHistoryList.appendChild(item);
        });
    }catch(err){console.error(err);}
}
document.addEventListener("DOMContentLoaded",loadAgerbotHistory);

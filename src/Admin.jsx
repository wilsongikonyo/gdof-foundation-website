import { useEffect, useState } from "react";
import "./admin.css";
import { programDirectory } from "./programDirectory.js";
import AdminAIStudio from "./AdminAIStudio.jsx";
import AdminDocuments from "./AdminDocuments.jsx";

const roleTabs = { super_admin: ["Overview", "Document Centre", "Website content", "AI Story Studio", "Pending Approval", "Program directory", "Program stories", "Partners & grants", "Media library", "Enquiries", "Donations", "Finance Centre", "Administrators", "Audit log"], editor: ["Overview", "Website content", "Program stories", "Media library", "Enquiries"], finance: ["Overview", "Donations", "Finance Centre"], viewer: ["Overview"] };
const roleLabels = { super_admin: "Super Admin", editor: "Editor", finance: "Finance", viewer: "Viewer" };
const defaults = {
  tagline: "Empowering People. Transforming Communities.",
  heroFoot: "A foundation focused on people and lasting progress.", programsIntro: "Our programs are designed around the needs people face and the potential every community holds.", governanceIntro: "GDOF is overseen by its Board of Directors, with day-to-day leadership responsible for implementing board-approved priorities.",
  announcementEnabled: "false", announcementTitle: "", announcementText: "", announcementLinkText: "", announcementLinkUrl: "",
  adminLoginButtonEnabled: "false",
  resource1Title: "", resource1Description: "", resource1Url: "", resource2Title: "", resource2Description: "", resource2Url: "", resource3Title: "", resource3Description: "", resource3Url: "",
  about: "Global Development and Opportunity Foundation (GDOF) is a Delaware-incorporated nonprofit organization working to advance human wellbeing and sustainable community development.",
  mission: "We believe lasting development begins when people have access to the support, resources and opportunities to shape their own future.",
  contactEmail: "",
  heroTitleLine1: "Opportunity can",
  heroTitleLine2: "change everything.",
  heroDescription: "We work to expand opportunity, strengthen communities and help people build more secure, hopeful futures.",
  program1Title: "Food Security & Family Support",
  program1Description: "Helping households facing hardship access essential food and practical support, with dignity and care.",
  program2Title: "Education & Bursaries",
  program2Description: "Expanding access to learning through education assistance for deserving secondary, college and university students.",
  program3Title: "Youth Entrepreneurship",
  program3Description: "Supporting promising youth-led ideas through charitable grants, mentorship and pathways to sustainable enterprise.",
  program4Title: "Employment & Livelihoods",
  program4Description: "Helping people overcome barriers to work and build stable livelihoods through practical opportunity and support.",
  program5Title: "Community Development",
  program5Description: "Working with communities and partners on locally relevant initiatives that strengthen resilience and wellbeing.",
  program6Title: "Emergency Relief",
  program6Description: "Coordinating responsive assistance for communities affected by emergencies and unexpected hardship.",
  program7Title: "Animal Rescue & Welfare",
  program7Description: "Providing occasional donations or practical assistance to responsible individuals and community rescuers who care for animals in need, including help with food, veterinary treatment and safe shelter.",
  leader1Name: "Wilson Maira Gikonyo", leader1Role: "Founder & Executive Director",
  leader2Name: "Rachael Maina", leader2Role: "President & Board Chairperson",
  leader3Name: "Mourene Maina", leader3Role: "Treasurer",
  leader4Name: "Samson Kibe", leader4Role: "Secretary",
  leader5Name: "Morris Kyalo", leader5Role: "Independent Director",
};

export default function Admin() {
  const [user, setUser] = useState(null);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [tab, setTab] = useState("Overview");
  const [data, setData] = useState({ enquiries: [], donations: [], admins: [], auditLogs: [], content: defaults });
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);
  const [radarNotifications,setRadarNotifications]=useState([]);
  const [radarUnread,setRadarUnread]=useState(0);
  const [radarOpen,setRadarOpen]=useState(false);
  const [radarScanning,setRadarScanning]=useState(false);
  const [radarError,setRadarError]=useState("");
  const [eligibilityBusy,setEligibilityBusy]=useState({});
  const [eligibilityErrors,setEligibilityErrors]=useState({});
  const [radarCategoryFilter,setRadarCategoryFilter]=useState("All categories");
  const [radarContinentFilter,setRadarContinentFilter]=useState("All regions");
  const [radarCountryFilter,setRadarCountryFilter]=useState("All countries");
  const [newAdmin, setNewAdmin] = useState({ email: "", password: "", role: "editor" });
  const [mediaFiles, setMediaFiles] = useState([]);
  const [mediaBusy, setMediaBusy] = useState(false);
  const [stories, setStories] = useState([]);
  const [storyForm, setStoryForm] = useState({id:"",program:"1",title:"",summary:"",body:"",imageUrl:"",imageAlt:"",caption:"",images:[],publishedAt:new Date().toISOString().slice(0,10),published:false});
  const [storyBusy, setStoryBusy] = useState(false);
  const [directorySettings,setDirectorySettings]=useState({categories:{},items:{},disclaimerVisible:true});
  const [directoryBusy,setDirectoryBusy]=useState(false);
  const directoryLabels={"food-security-family-support":"Food Security & Family Support","education-bursaries":"Education & Bursaries","youth-entrepreneurship":"Youth Entrepreneurship","employment-livelihoods":"Employment & Livelihoods","animal-rescue-welfare":"Animal Rescue & Welfare","community-development":"Community Development","emergency-relief":"Emergency Relief"};
  const [partnerships,setPartnerships]=useState([]);
  const [finance,setFinance]=useState({payouts:[],expenses:[]});
  const [financeBusy,setFinanceBusy]=useState(false);
  const [expenseForm,setExpenseForm]=useState({amount:"",currency:"USD",purpose:"",programme:"",recipient:"",payment_method:"Bank transfer",reference:"",expense_date:new Date().toISOString().slice(0,10)});

  const [partnerBusy,setPartnerBusy]=useState(false);
  const [partnerForm,setPartnerForm]=useState({id:"",partnerName:"",partnerType:"Foundation / charitable trust",title:"",program:"",supportType:"Grant funding",amount:"",currency:"USD",startDate:"",endDate:"",status:"Active",publicDescription:"",internalNotes:"",showPublic:false});
  const tabs = roleTabs[user?.role || "super_admin"] || roleTabs.viewer;

  const api = async (path, options = {}) => {
    const response = await fetch(path, { credentials: "same-origin", ...options, headers: { "Content-Type": "application/json", ...(options.headers || {}) } });
    const result = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(result.error || "The request could not be completed.");
    return result;
  };
  const refresh = async () => {
    const result = await api("/api/admin/data");
    setData({ ...result, content: { ...defaults, ...(result.content || {}) } });
  };
  useEffect(() => { api("/api/admin/me").then(r => { setUser(r.user); return refresh(); }).catch(() => {}); }, []);
  useEffect(() => {
    if (!user || user.role !== "super_admin") return;
    let active=true;
    const load=async()=>{
      try {
        const result=await api("/api/admin/notifications");
        if(active){setRadarNotifications(Array.isArray(result.notifications)?result.notifications:[]);setRadarUnread(Number(result.unread_count)||0);setRadarError("");}
      } catch(err) { if(active) setRadarError(err.message); }
    };
    load();
    const timer=setInterval(load,60000);
    return ()=>{active=false;clearInterval(timer);};
  },[user]);
  const scanRadar=async()=>{
    setRadarScanning(true);setRadarError("");
    try {
      const scanResult=await api("/api/admin/notifications/scan-now",{method:"POST",body:"{}"});
      const result=await api("/api/admin/notifications");
      setRadarNotifications(Array.isArray(result.notifications)?result.notifications:[]);
      setRadarUnread(Number(result.unread_count)||0);
      setRadarError(scanResult.scan_message||"Scan completed.");
    } catch(err) { setRadarError(err.message); }
    finally { setRadarScanning(false); }
  };
  const analyzeEligibility=async(id)=>{
    setEligibilityBusy(current=>({...current,[id]:true}));
    setEligibilityErrors(current=>({...current,[id]:""}));
    try {
      const result=await api("/api/admin/notifications/"+encodeURIComponent(id)+"/analyze-eligibility",{method:"POST",body:"{}"});
      setRadarNotifications(items=>items.map(item=>item.id===id?{...item,eligibility_analysis:result.analysis}:item));
    } catch(err) { setEligibilityErrors(current=>({...current,[id]:err.message})); }
    finally { setEligibilityBusy(current=>({...current,[id]:false})); }
  };
  const markRadarRead=async(id)=>{
    try {
      await api("/api/admin/notifications/"+encodeURIComponent(id)+"/read",{method:"PATCH",body:"{}"});
      setRadarNotifications(items=>items.map(item=>item.id===id?{...item,read:true}:item));
      setRadarUnread(count=>Math.max(0,count-1));
    } catch(err) { setRadarError(err.message); }
  };

  const loadMedia = async () => {
    setMediaBusy(true);
    try { const result=await api("/api/admin/media"); setMediaFiles(result.files||[]); }
    catch(err) { setNotice(err.message); }
    finally { setMediaBusy(false); }
  };
  useEffect(() => { if (user && (tab==="Media library" || tab==="Program stories")) loadMedia(); }, [user,tab]);
  const loadStories = async () => {
    try { const result=await api("/api/admin/stories"); setStories(result.stories||[]); }
    catch(err) { setNotice(err.message); }
  };
  useEffect(() => { if (user && tab==="Program stories") loadStories(); }, [user,tab]);
  const loadDirectorySettings=async()=>{try{const result=await api("/api/admin/program-directory");setDirectorySettings({categories:result.settings?.categories||{},items:result.settings?.items||{},disclaimerVisible:result.settings?.disclaimerVisible!==false});}catch(err){setNotice(err.message);}};
  useEffect(()=>{if(user?.role==="super_admin"&&tab==="Program directory")loadDirectorySettings();},[user,tab]);
  const saveDirectorySettings=async()=>{setDirectoryBusy(true);setNotice("");try{const result=await api("/api/admin/program-directory",{method:"PUT",body:JSON.stringify({settings:directorySettings})});setDirectorySettings(result.settings);setNotice("Program directory visibility settings saved and published.");}catch(err){setNotice(err.message);}finally{setDirectoryBusy(false);}};
  const setCategoryVisibility=(slug,visible)=>setDirectorySettings(current=>({...current,categories:{...current.categories,[slug]:visible}}));
  const setItemVisibility=(slug,title,visible)=>setDirectorySettings(current=>({...current,items:{...current.items,[slug]:{...(current.items[slug]||{}),[title]:visible}}}));
  const loadFinance=async()=>{setFinanceBusy(true);try{const result=await api("/api/admin/finance");setFinance({payouts:result.payouts||[],expenses:result.expenses||[]});}catch(err){setNotice(err.message);}finally{setFinanceBusy(false);}};
  useEffect(()=>{if(user&&tab==="Finance Centre")loadFinance();},[user,tab]);
  const saveExpense=async e=>{e.preventDefault();setFinanceBusy(true);setNotice("");try{await api("/api/admin/finance/expenses",{method:"POST",body:JSON.stringify(expenseForm)});setExpenseForm({amount:"",currency:"USD",purpose:"",programme:"",recipient:"",payment_method:"Bank transfer",reference:"",expense_date:new Date().toISOString().slice(0,10)});await loadFinance();setNotice("Expenditure record saved.");}catch(err){setNotice(err.message);}finally{setFinanceBusy(false);}};
  const loadPartnerships=async()=>{try{const result=await api("/api/admin/partnerships");setPartnerships(result.partnerships||[]);}catch(err){setNotice(err.message);}};
  useEffect(()=>{if(user&&tab==="Partners & grants")loadPartnerships();},[user,tab]);
  const savePartnership=async e=>{e.preventDefault();setPartnerBusy(true);setNotice("");try{const item={...partnerForm,id:partnerForm.id||crypto.randomUUID()};const next=partnerForm.id?partnerships.map(x=>x.id===partnerForm.id?item:x):[item,...partnerships];const result=await api("/api/admin/partnerships",{method:"PUT",body:JSON.stringify({partnerships:next})});setPartnerships(result.partnerships||next);setPartnerForm({id:"",partnerName:"",partnerType:"Foundation / charitable trust",title:"",program:"",supportType:"Grant funding",amount:"",currency:"USD",startDate:"",endDate:"",status:"Active",publicDescription:"",internalNotes:"",showPublic:false});setNotice(item.id&&partnerships.some(x=>x.id===item.id)?"Partnership record updated.":"Partnership record added.");}catch(err){setNotice(err.message);}finally{setPartnerBusy(false);}};
  const editPartnership=item=>{setPartnerForm({...item});window.scrollTo({top:0,behavior:"smooth"});};
  const deletePartnership=async id=>{if(!window.confirm("Delete this partner/grant record?"))return;setPartnerBusy(true);try{const next=partnerships.filter(x=>x.id!==id);const result=await api("/api/admin/partnerships",{method:"PUT",body:JSON.stringify({partnerships:next})});setPartnerships(result.partnerships||next);setNotice("Partnership record deleted.");}catch(err){setNotice(err.message);}finally{setPartnerBusy(false);}};
  const uploadStoryImage = async e => {
    const files=Array.from(e.target.files||[]); if(!files.length) return; if((storyForm.images||[]).length+files.length>12){setNotice("A story can contain up to 12 photographs.");e.target.value="";return;}
    setStoryBusy(true); setNotice("");
    try {
      const uploaded=[];
      for(const file of files){
        const form=new FormData(); form.append("file",file);
        const response=await fetch("/api/admin/media",{method:"POST",credentials:"same-origin",body:form});
        const result=await response.json().catch(()=>({}));
        if(!response.ok) throw new Error(result.error||("Image upload failed: "+file.name));
        uploaded.push({url:result.file.url,alt:file.name.replace(/\.[^.]+$/,"").replace(/[-_]/g," "),caption:""});
      }
      setStoryForm(current=>{const images=[...(current.images||[]),...uploaded];return {...current,images,imageUrl:images[0]?.url||"",imageAlt:images[0]?.alt||"",caption:images[0]?.caption||""};});
      await loadMedia();
      setNotice(uploaded.length+" image"+(uploaded.length===1?"":"s")+" uploaded and attached to this story.");
    } catch(err) { setNotice(err.message); }
    finally { setStoryBusy(false); e.target.value=""; }
  };
  const toggleStoryLibraryImage = file => {
    setStoryForm(current=>{
      const images=current.images||[];
      const exists=images.some(image=>image.url===file.url);
      if(!exists&&images.length>=12){setNotice("A story can contain up to 12 photographs.");return current;} const next=exists?images.filter(image=>image.url!==file.url):[...images,{url:file.url,alt:file.key.split("/").pop().replace(/[-_]/g," "),caption:""}];
      return {...current,images:next,imageUrl:next[0]?.url||"",imageAlt:next[0]?.alt||"",caption:next[0]?.caption||""};
    });
  };
  const updateStoryImage = (index,field,value) => setStoryForm(current=>{
    const images=(current.images||[]).map((image,i)=>i===index?{...image,[field]:value}:image);
    return {...current,images,imageUrl:images[0]?.url||"",imageAlt:images[0]?.alt||"",caption:images[0]?.caption||""};
  });
  const saveStory = async e => {
    e.preventDefault(); setStoryBusy(true); setNotice("");
    try {
      const images=(storyForm.images||[]).filter(image=>image&&image.url).slice(0,12); const item={...storyForm,images,imageUrl:images[0]?.url||storyForm.imageUrl||"",imageAlt:images[0]?.alt||storyForm.imageAlt||"",caption:images[0]?.caption||storyForm.caption||"",id:storyForm.id||crypto.randomUUID()};
      const next=storyForm.id?stories.map(x=>x.id===storyForm.id?item:x):[item,...stories];
      const result=await api("/api/admin/stories",{method:"PUT",body:JSON.stringify({stories:next})});
      setStories(result.stories||next);
      setStoryForm({id:"",program:"1",title:"",summary:"",body:"",imageUrl:"",imageAlt:"",caption:"",images:[],publishedAt:new Date().toISOString().slice(0,10),published:false});
      setNotice(item.published?"Story published successfully.":"Story saved as a draft.");
    } catch(err) { setNotice(err.message); }
    finally { setStoryBusy(false); }
  };
  const editStory = story => { const images=Array.isArray(story.images)&&story.images.length?story.images:(story.imageUrl?[{url:story.imageUrl,alt:story.imageAlt||story.title,caption:story.caption||""}]:[]); setStoryForm({...story,images}); window.scrollTo({top:0,behavior:"smooth"}); };
  const deleteStory = async id => {
    if(!window.confirm("Delete this program story?")) return;
    setStoryBusy(true);
    try { const next=stories.filter(x=>x.id!==id); const result=await api("/api/admin/stories",{method:"PUT",body:JSON.stringify({stories:next})}); setStories(result.stories||next); setNotice("Story deleted."); }
    catch(err) { setNotice(err.message); } finally { setStoryBusy(false); }
  };
  const uploadMedia = async e => {
    const file=e.target.files?.[0]; if(!file) return;
    setMediaBusy(true); setNotice("");
    try {
      const form=new FormData(); form.append("file",file);
      const response=await fetch("/api/admin/media",{method:"POST",credentials:"same-origin",body:form});
      const result=await response.json().catch(()=>({}));
      if(!response.ok) throw new Error(result.error||"Image upload failed.");
      await loadMedia(); setNotice("Image uploaded successfully.");
    } catch(err) { setNotice(err.message); }
    finally { setMediaBusy(false); e.target.value=""; }
  };
  const deleteMedia = async key => {
    if(!window.confirm("Delete this image permanently? Any page using its URL will no longer display it.")) return;
    setMediaBusy(true); setNotice("");
    try {
      const response=await fetch("/api/admin/media/"+key.split("/").map(encodeURIComponent).join("/"),{method:"DELETE",credentials:"same-origin"});
      const result=await response.json().catch(()=>({}));
      if(!response.ok) throw new Error(result.error||"Could not delete image.");
      setMediaFiles(files=>files.filter(file=>file.key!==key)); setNotice("Image deleted.");
    } catch(err) { setNotice(err.message); }
    finally { setMediaBusy(false); }
  };
  const login = async e => {
    e.preventDefault(); setBusy(true); setNotice("");
    try { const r = await api("/api/admin/login", { method: "POST", body: JSON.stringify({ email, password }) }); setUser(r.user); setPassword(""); await refresh(); }
    catch (err) { setNotice(err.message); } finally { setBusy(false); }
  };
  const logout = async () => { await api("/api/admin/logout", { method: "POST", body: "{}" }).catch(() => {}); setUser(null); setData({ enquiries: [], donations: [], admins: [], auditLogs: [], content: defaults }); };
  const saveContent = async e => { e.preventDefault(); setBusy(true); setNotice(""); try { await api("/api/admin/content", { method: "PUT", body: JSON.stringify(data.content) }); setNotice("Website content saved."); } catch (err) { setNotice(err.message); } finally { setBusy(false); } };
  const setMessageStatus = async (id, status) => { try { await api("/api/admin/enquiries/" + encodeURIComponent(id), { method: "PATCH", body: JSON.stringify({ status }) }); await refresh(); } catch (err) { setNotice(err.message); } };
  const addAdmin = async e => { e.preventDefault(); setBusy(true); try { await api("/api/admin/admins", { method: "POST", body: JSON.stringify(newAdmin) }); setNewAdmin({ email: "", password: "", role: "editor" }); await refresh(); setNotice("Administrator added."); } catch (err) { setNotice(err.message); } finally { setBusy(false); } };
  const changeAdminRole = async (id, role) => { try { await api("/api/admin/admins/" + encodeURIComponent(id), { method: "PATCH", body: JSON.stringify({ role }) }); await refresh(); setNotice("Administrator role updated."); } catch (err) { setNotice(err.message); } };
  const toggleAdmin = async (id, active) => { try { await api("/api/admin/admins/" + encodeURIComponent(id), { method: "PATCH", body: JSON.stringify({ active: !active }) }); await refresh(); } catch (err) { setNotice(err.message); } };

  if (!user) return <div className="admin-shell"><div className="admin-login"><a className="admin-back" href="/">← Back to GDOF website</a><div className="admin-mark">GDOF</div><p className="admin-eyebrow">SECURE ADMINISTRATION</p><h1>Welcome back.</h1><p className="admin-muted">Sign in to manage the foundation website and records.</p><form onSubmit={login}><label>Administrator email<input type="email" autoComplete="username" required value={email} onChange={e=>setEmail(e.target.value)} /></label><label>Password<input type="password" autoComplete="current-password" required value={password} onChange={e=>setPassword(e.target.value)} /></label><button disabled={busy}>{busy ? "Signing in…" : "Sign in securely →"}</button>{notice && <p className="admin-notice">{notice}</p>}</form><small>Access is restricted to authorized GDOF administrators.</small></div></div>;

  return <div className="admin-app"><aside className="admin-sidebar"><a href="/" className="admin-brand"><span>GDOF</span><b>ADMINISTRATION</b></a><div className="admin-nav-label">WORKSPACE</div><div className="admin-role-label">{roleLabels[user.role] || "Viewer"}</div>{tabs.map(t=><button key={t} className={tab===t?"active":""} onClick={()=>setTab(t)}>{t}</button>)}<div className="admin-side-bottom"><small>Signed in as</small><b>{user.email}</b><button onClick={logout}>Sign out ↗</button><a href="/">← View public website</a></div></aside>
  <main className="admin-main"><header className="admin-top"><div><span>GDOF / ADMIN</span><h1>{tab}</h1></div><div className="admin-top-actions">{user.role==="super_admin" && <div className="radar-wrap"><button type="button" className="radar-bell" aria-label={`Open funding notifications, ${radarUnread} unread`} aria-expanded={radarOpen} onClick={()=>{setRadarOpen(open=>!open);if(!radarOpen){api("/api/admin/notifications").then(result=>{setRadarNotifications(result.notifications||[]);setRadarUnread(Number(result.unread_count)||0);setRadarError("");}).catch(err=>setRadarError(err.message));}}}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21h4"/></svg>{radarUnread>0&&<span className="radar-count">{radarUnread>99?"99+":radarUnread}</span>}</button>{radarOpen&&<section className="radar-panel" aria-label="Grants and funding notifications"><div className="radar-panel-head"><div><strong>Grants &amp; Funding Radar</strong><small>{radarUnread} unread opportunities</small></div><button type="button" aria-label="Close notifications" onClick={()=>setRadarOpen(false)}>×</button></div><button type="button" className="radar-scan" onClick={scanRadar} disabled={radarScanning}><span className={radarScanning?"radar-spinner":""}>{radarScanning?"◌":"↻"}</span>{radarScanning?"Scanning funding sources…":"Scan for New Funds Now"}</button>{radarError&&<p className="radar-error">{radarError}</p>}<div className="radar-filters" aria-label="Filter funding opportunities">
<label>Category<select value={radarCategoryFilter} onChange={e=>setRadarCategoryFilter(e.target.value)}>{["All categories","Food Security","Education","Youth Entrepreneurship","Employment & Livelihoods","Animal Welfare","Community Development","Emergency Relief","Health","Climate & Environment","Women & Girls","Disability Inclusion","Water & Sanitation","Human Rights"].map(x=><option key={x}>{x}</option>)}</select></label>
<label>Continent<select value={radarContinentFilter} onChange={e=>setRadarContinentFilter(e.target.value)}>{["All regions","Africa","Asia","Europe","North America","South America","Oceania","Global / Multi-country","Unknown"].map(x=><option key={x}>{x}</option>)}</select></label>
<label>Country<select value={radarCountryFilter} onChange={e=>setRadarCountryFilter(e.target.value)}>{["All countries","United States","Kenya","Uganda","Tanzania","Rwanda","Ethiopia","South Africa","Nigeria","Ghana","United Kingdom","Germany","France","Netherlands","Canada","Australia","India","Bangladesh","Ukraine","Global / Multi-country","Unknown"].map(x=><option key={x}>{x}</option>)}</select></label>
<button type="button" className="radar-filter-reset" onClick={()=>{setRadarCategoryFilter("All categories");setRadarContinentFilter("All regions");setRadarCountryFilter("All countries");}}>Clear filters</button>
</div>
{(() => { const categoryOf=item=>{const s=(item.matched_gdof_category+" "+item.title+" "+(item.tags||[]).join(" ")).toLowerCase();const map=[["Food Security",/food|nutrition|agricultur/],["Education",/education|school|scholarship|learning/],["Youth Entrepreneurship",/youth|entrepreneur|microenterprise|small business/],["Employment & Livelihoods",/employment|livelihood|workforce|job training/],["Animal Welfare",/animal|wildlife|veterinar/],["Community Development",/community|housing|local development/],["Emergency Relief",/emergency|disaster|humanitarian|crisis/],["Health",/health|medical|clinic/],["Climate & Environment",/climate|environment|conservation/],["Women & Girls",/women|girls|gender/],["Disability Inclusion",/disability|disabled|accessibility/],["Water & Sanitation",/water|sanitation|hygiene/],["Human Rights",/human rights|protection|rights/]];return map.find(([label,re])=>re.test(s))?.[0]||"Other";}; const filtered=radarNotifications.filter(item=>{const cat=categoryOf(item);const country=item.country||(item.source_name==="Grants.gov"?"United States":"Unknown");const continent=item.continent||(item.source_name==="Grants.gov"?"North America":"Unknown");return (radarCategoryFilter==="All categories"||cat===radarCategoryFilter)&&(radarContinentFilter==="All regions"||continent===radarContinentFilter)&&(radarCountryFilter==="All countries"||country===radarCountryFilter);}); return <div className="radar-list">{filtered.length===0?<div className="radar-empty">{radarNotifications.length?"No opportunities match these filters.":"No funding notifications yet. Run a scan to check connected funding sources."}</div>:filtered.map(item=><article className={`radar-card ${item.read?"is-read":"is-unread"}`} key={item.id}><div className="radar-card-top"><span className={`radar-type ${item.type==="government"?"government":"independent"}`}>{item.type==="government"?"Government Grant":"Independent / Foundation Fund"}</span><span className="radar-score">{Number(item.fit_score)||0}% GDOF Match</span></div><h3>{item.title}</h3><p className="radar-funder">{item.funder}{item.source_name&&<span className="radar-source"> · Source: {item.source_name}</span>}</p><div className="radar-meta"><span><b>Amount</b>{item.amount||"Not stated"}</span><span><b>Deadline</b>{item.deadline||"Not stated"}</span></div><p className="radar-category">{item.matched_gdof_category||"GDOF programme match not specified"} · {item.country||(item.source_name==="Grants.gov"?"United States":"Country not specified")} · {item.continent||(item.source_name==="Grants.gov"?"North America":"Region not specified")}</p><p className="radar-eligibility">{item.eligibility_note||"Eligibility details were not supplied; verify directly with the funder."}</p><button type="button" className="radar-analyze" disabled={Boolean(eligibilityBusy[item.id])} onClick={()=>analyzeEligibility(item.id)}>{eligibilityBusy[item.id]?"Checking eligibility…":item.eligibility_analysis?"Recheck GDOF eligibility":"Analyse GDOF eligibility"}</button>{eligibilityErrors[item.id]&&<p className="radar-analysis-error" role="alert">{eligibilityErrors[item.id]}</p>}{item.eligibility_analysis&&<section className="radar-analysis"><div className="radar-analysis-head"><strong>Preliminary eligibility assessment</strong><span>{item.eligibility_analysis.score}% estimated fit</span></div><p className="radar-analysis-verdict">{item.eligibility_analysis.verdict} · {item.eligibility_analysis.confidence}% research confidence</p><p>{item.eligibility_analysis.summary}</p>{item.eligibility_analysis.strengths?.length>0&&<><b>Potential strengths</b><ul>{item.eligibility_analysis.strengths.map((x,n)=><li key={n}>{x}</li>)}</ul></>}{item.eligibility_analysis.blockers?.length>0&&<><b>Potential blockers</b><ul>{item.eligibility_analysis.blockers.map((x,n)=><li key={n}>{x}</li>)}</ul></>}{item.eligibility_analysis.unknowns?.length>0&&<><b>Still to verify</b><ul>{item.eligibility_analysis.unknowns.map((x,n)=><li key={n}>{x}</li>)}</ul></>}{item.eligibility_analysis.actions?.length>0&&<><b>Recommended next steps</b><ul>{item.eligibility_analysis.actions.map((x,n)=><li key={n}>{x}</li>)}</ul></>}{item.eligibility_analysis.sources?.length>0&&<><b>Research sources</b><ul>{item.eligibility_analysis.sources.map((x,n)=><li key={n}><a href={x.url} target="_blank" rel="noopener noreferrer">{x.title||x.url} ↗</a>{x.why_relevant&&<small>{x.why_relevant}</small>}</li>)}</ul></>}<small className="radar-analysis-note">{item.eligibility_analysis.score_note} Assessed {new Date(item.eligibility_analysis.assessed_at).toLocaleString()}.</small></section>}<a className="radar-apply" href={item.apply_url} target="_blank" rel="noopener noreferrer" onClick={()=>markRadarRead(item.id)}>Open Application Link ↗</a>{!item.read&&<span className="radar-unread-dot" aria-label="Unread"/>}</article>)}</div>; })()}<p className="radar-disclaimer">Match scores are screening estimates, not confirmation of eligibility or funding. Verify requirements with each funder.</p></section>}</div>}<div className="admin-online"><i/> Secure session</div></div></header>{notice && <div className="admin-banner">{notice}</div>}
  {tab==="Document Centre" && user.role==="super_admin" && <AdminDocuments onNotice={setNotice}/>}
  {tab==="Overview" && <><p className="admin-intro">A snapshot of your foundation website and activity.</p><div className="admin-stats"><article><small>ENQUIRIES</small><strong>{data.counts?.enquiries ?? data.enquiries.length}</strong><span>Contact submissions</span></article><article><small>DONATIONS RECORDED</small><strong>{data.counts?.donations ?? data.donations.length}</strong><span>Verified payment records</span></article><article><small>ADMINISTRATORS</small><strong>{data.counts?.admins ?? "—"}</strong><span>Accounts with access</span></article></div><section className="admin-panel"><h2>Administration checklist</h2><p>Keep public information accurate, review incoming enquiries and confirm donation records against your payment provider.</p><p className="admin-warning">Donation records appear here only after a verified payment webhook has been connected. Never treat a checkout redirect as proof of payment.</p></section></>}
  {tab==="Website content" && <form className="admin-panel admin-editor" onSubmit={saveContent}>
    <p className="admin-intro">Edit the content displayed on your public GDOF website. Save your changes to publish them to the homepage.</p>
    <h2>Homepage introduction</h2>
    <label>Brand tagline<input value={data.content.tagline||""} onChange={e=>setData({...data,content:{...data.content,tagline:e.target.value}})}/></label>
    <label>Hero headline — first line<input value={data.content.heroTitleLine1||""} onChange={e=>setData({...data,content:{...data.content,heroTitleLine1:e.target.value}})}/></label>
    <label>Hero headline — emphasized second line<input value={data.content.heroTitleLine2||""} onChange={e=>setData({...data,content:{...data.content,heroTitleLine2:e.target.value}})}/></label>
    <label>Hero introductory text<textarea rows="3" value={data.content.heroDescription||""} onChange={e=>setData({...data,content:{...data.content,heroDescription:e.target.value}})}/></label>
    <label>About the foundation<textarea rows="5" value={data.content.about||""} onChange={e=>setData({...data,content:{...data.content,about:e.target.value}})}/></label>
    <label>Mission statement<textarea rows="4" value={data.content.mission||""} onChange={e=>setData({...data,content:{...data.content,mission:e.target.value}})}/></label>

    <h2>Additional homepage content</h2>
    <label>Hero supporting line<input value={data.content.heroFoot||""} onChange={e=>setData({...data,content:{...data.content,heroFoot:e.target.value}})}/></label>
    <label>Programs introduction<textarea rows="2" value={data.content.programsIntro||""} onChange={e=>setData({...data,content:{...data.content,programsIntro:e.target.value}})}/></label>
    <label>Governance introduction<textarea rows="2" value={data.content.governanceIntro||""} onChange={e=>setData({...data,content:{...data.content,governanceIntro:e.target.value}})}/></label>
    <h2>Admin access link</h2>
    <p className="admin-help">The administration dashboard remains available at /admin whether or not its public navigation link is displayed.</p>
    <label><span><input type="checkbox" checked={data.content.adminLoginButtonEnabled==="true"} onChange={e=>setData({...data,content:{...data.content,adminLoginButtonEnabled:e.target.checked?"true":"false"}})}/> Show Admin Login link in the public website navigation</span></label>
    <h2>Homepage announcement</h2>
    <label><span><input type="checkbox" checked={data.content.announcementEnabled==="true"} onChange={e=>setData({...data,content:{...data.content,announcementEnabled:e.target.checked?"true":"false"}})}/> Display announcement banner</span></label>
    <label>Announcement heading<input value={data.content.announcementTitle||""} onChange={e=>setData({...data,content:{...data.content,announcementTitle:e.target.value}})}/></label>
    <label>Announcement message<textarea rows="2" value={data.content.announcementText||""} onChange={e=>setData({...data,content:{...data.content,announcementText:e.target.value}})}/></label>
    <label>Link label<input value={data.content.announcementLinkText||""} onChange={e=>setData({...data,content:{...data.content,announcementLinkText:e.target.value}})}/></label>
    <label>Link URL (HTTPS)<input type="url" value={data.content.announcementLinkUrl||""} onChange={e=>setData({...data,content:{...data.content,announcementLinkUrl:e.target.value}})}/></label>
    <h2>Public documents and resources</h2>
    <p className="admin-help">Paste public HTTPS links to approved policies, annual reports or other documents hosted securely.</p>
    {[1,2,3].map(i=><div className="admin-content-group" key={i}><h3>Resource {i}</h3><label>Title<input value={data.content["resource"+i+"Title"]||""} onChange={e=>setData({...data,content:{...data.content,["resource"+i+"Title"]:e.target.value}})}/></label><label>Description<input value={data.content["resource"+i+"Description"]||""} onChange={e=>setData({...data,content:{...data.content,["resource"+i+"Description"]:e.target.value}})}/></label><label>Public URL<input type="url" value={data.content["resource"+i+"Url"]||""} onChange={e=>setData({...data,content:{...data.content,["resource"+i+"Url"]:e.target.value}})}/></label></div>)}
    <h2>Our seven programs</h2>
    {[1,2,3,4,5,6,7].map(i=><div className="admin-content-group" key={i}><h3>Program {String(i).padStart(2,"0")}</h3><label>Program title<input value={data.content["program"+i+"Title"]||""} onChange={e=>setData({...data,content:{...data.content,["program"+i+"Title"]:e.target.value}})}/></label><label>Program description<textarea rows="3" value={data.content["program"+i+"Description"]||""} onChange={e=>setData({...data,content:{...data.content,["program"+i+"Description"]:e.target.value}})}/></label></div>)}
    <h2>Leadership and board profiles</h2>
    {[1,2,3,4,5].map(i=><div className="admin-content-group" key={i}><h3>Board member {i}</h3><label>Full name<input value={data.content["leader"+i+"Name"]||""} onChange={e=>setData({...data,content:{...data.content,["leader"+i+"Name"]:e.target.value}})}/></label><label>Position / role<input value={data.content["leader"+i+"Role"]||""} onChange={e=>setData({...data,content:{...data.content,["leader"+i+"Role"]:e.target.value}})}/></label></div>)}
    <h2>Contact information</h2>
    <label>Public contact email<input type="email" value={data.content.contactEmail||""} onChange={e=>setData({...data,content:{...data.content,contactEmail:e.target.value}})}/></label>
    <button disabled={busy}>{busy?"Saving…":"Save and publish website content"}</button>
    <p className="admin-help">Changes are stored in the GDOF database and displayed on the public homepage after saving. Images and the remaining design sections are not yet editable here.</p>
  </form>}
  {tab==="AI Story Studio" && user.role==="super_admin" && <AdminAIStudio view="studio" onNotice={setNotice}/>}
  {tab==="Pending Approval" && user.role==="super_admin" && <AdminAIStudio view="queue" onNotice={setNotice}/>}
  {tab==="Program directory" && user.role==="super_admin" && <section className="admin-panel admin-directory">
    <p className="admin-intro">Control which external reference initiatives appear on the public website. Hidden entries are not deleted and can be restored at any time.</p>
    <div className="admin-content-group"><h2>Directory disclaimer</h2><label className="story-publish"><input type="checkbox" checked={directorySettings.disclaimerVisible!==false} onChange={e=>setDirectorySettings(current=>({...current,disclaimerVisible:e.target.checked}))}/> Show the discreet note explaining that these are external examples aligned with GDOF goals, not GDOF projects</label></div>
    <h2>Program categories and entries</h2>
    {Object.entries(programDirectory).map(([slug,items])=><details className="admin-directory-group" key={slug}><summary><strong>{directoryLabels[slug]||slug}</strong><span>{directorySettings.categories[slug]===false?"Hidden":"Visible"} · {items.length} references</span></summary>
      <label className="story-publish"><input type="checkbox" checked={directorySettings.categories[slug]!==false} onChange={e=>setCategoryVisibility(slug,e.target.checked)}/> Show this program category and its reference list on the public website</label>
      <div className="admin-directory-items">{items.map(item=><label className="story-publish" key={item[0]}><input type="checkbox" checked={directorySettings.items[slug]?.[item[0]]!==false} onChange={e=>setItemVisibility(slug,item[0],e.target.checked)}/><span>{item[0]} <small>{directorySettings.items[slug]?.[item[0]]===false?"(Hidden)":"(Visible)"}</small></span></label>)}</div>
    </details>)}
    <div className="story-actions"><button type="button" disabled={directoryBusy} onClick={saveDirectorySettings}>{directoryBusy?"Saving…":"Save visibility settings"}</button></div>
    <p className="admin-help">Only Super Admin can change these controls. Changes take effect on the public website after saving. Hiding a category or item does not erase its source data.</p>
  </section>}
  {tab==="Program stories" && <section className="admin-panel admin-stories">
    <p className="admin-intro">Create project updates and activity stories under one of GDOF's six program categories. Images uploaded here are also saved in the Media Library.</p>
    <form className="story-editor" onSubmit={saveStory}>
      <h2>{storyForm.id?"Edit program story":"Add a program story"}</h2>
      <label>Program category<select value={storyForm.program} onChange={e=>setStoryForm({...storyForm,program:e.target.value})}>{["Food Security & Family Support","Education & Bursaries","Youth Entrepreneurship","Employment & Livelihoods","Community Development","Emergency Relief","Animal Rescue & Welfare"].map((name,i)=><option value={String(i+1)} key={name}>{name}</option>)}</select></label>
      <label>Story title<input required maxLength="180" value={storyForm.title} onChange={e=>setStoryForm({...storyForm,title:e.target.value})} placeholder="e.g. Supporting young entrepreneurs through mobility"/></label>
      <label>Short summary<textarea required rows="2" maxLength="900" value={storyForm.summary} onChange={e=>setStoryForm({...storyForm,summary:e.target.value})} placeholder="A short introduction visitors will see before opening the story."/></label>
      <label>Full story<textarea required rows="7" maxLength="20000" value={storyForm.body} onChange={e=>setStoryForm({...storyForm,body:e.target.value})} placeholder="Describe the activity, its purpose, participants and verified outcomes."/></label>
      <div className="story-image-upload"><h3>Story photographs</h3><p className="admin-help">Add up to 12 photographs. They will be placed at regular intervals throughout the published story.</p><label className="media-upload-button">＋ Upload photographs<input type="file" accept="image/jpeg,image/png,image/webp,image/gif" multiple onChange={uploadStoryImage} disabled={storyBusy}/></label><p className="admin-help">Images upload to R2 and are added to the Media Library automatically. JPG, PNG, WebP or GIF; maximum 8 MB each.</p><h4>Choose from Media Library</h4><div className="story-library-picker">{mediaFiles.filter(file=>file.mediaType!=="video").map(file=><label className="story-library-option" key={file.key}><input type="checkbox" checked={(storyForm.images||[]).some(image=>image.url===file.url)} onChange={()=>toggleStoryLibraryImage(file)}/><img src={file.url} alt=""/><span>{file.key.split("/").pop()}</span></label>)}</div><h4>Selected photographs ({(storyForm.images||[]).length}/12)</h4>{(storyForm.images||[]).map((image,index)=><div className="story-image-item" key={image.url+index}><img src={image.url} alt={image.alt||"Selected story photograph"}/><div><label>Image description (alt text)<input value={image.alt||""} onChange={e=>updateStoryImage(index,"alt",e.target.value)} placeholder="Describe this photograph"/></label><label>Photo caption<input value={image.caption||""} onChange={e=>updateStoryImage(index,"caption",e.target.value)} placeholder="Optional caption"/></label><button type="button" className="admin-danger" onClick={()=>setStoryForm(current=>{const images=(current.images||[]).filter((_,i)=>i!==index);return {...current,images,imageUrl:images[0]?.url||"",imageAlt:images[0]?.alt||"",caption:images[0]?.caption||""};})}>Remove image</button></div></div>)}</div>
      <label>Activity / publication date<input type="date" value={storyForm.publishedAt} onChange={e=>setStoryForm({...storyForm,publishedAt:e.target.value})}/></label>
      <p className="admin-help">New and edited stories are saved as drafts for Super Admin review. Only a Super Admin can approve and publish them from the Pending Approval tab.</p>
      <div className="story-actions"><button disabled={storyBusy}>{storyBusy?"Saving…":storyForm.id?"Save story changes":"Save program story"}</button>{storyForm.id&&<button type="button" className="admin-secondary" onClick={()=>setStoryForm({id:"",program:"1",title:"",summary:"",body:"",imageUrl:"",imageAlt:"",caption:"",images:[],publishedAt:new Date().toISOString().slice(0,10),published:false})}>Cancel edit</button>}</div>
    </form>
    <h2>Existing program stories ({stories.length})</h2>
    {stories.length===0?<p className="admin-muted">No stories yet. Add your first story above.</p>:<div className="admin-table-wrap"><table><thead><tr><th>Story</th><th>Program</th><th>Status</th><th>Actions</th></tr></thead><tbody>{stories.map(story=><tr key={story.id}><td><b>{story.title}</b><small>{story.publishedAt||"No date"}</small></td><td>{["Food Security","Education","Youth Entrepreneurship","Employment","Community Development","Emergency Relief","Animal Rescue"][Number(story.program)-1]}</td><td>{story.published?"Published":"Draft"}</td><td><div className="story-actions"><button type="button" className="admin-secondary" onClick={()=>editStory(story)}>Edit</button><button type="button" className="admin-danger" onClick={()=>deleteStory(story.id)} disabled={storyBusy}>Delete</button></div></td></tr>)}</tbody></table></div>}
  </section>}
  {tab==="Partners & grants" && <section className="admin-panel admin-stories">
    <p className="admin-intro">Keep an internal register of GDOF grants, institutional partners, sponsorships, programme collaborations and in-kind support. Only records marked for public display appear on the website. Internal notes and funding amounts are never published publicly.</p>
    <form className="story-editor" onSubmit={savePartnership}>
      <h2>{partnerForm.id?"Edit partner / grant record":"Add a partner or grant"}</h2>
      <div className="admin-partner-grid">
        <label>Partner / funder name<input required maxLength="180" value={partnerForm.partnerName} onChange={e=>setPartnerForm({...partnerForm,partnerName:e.target.value})} placeholder="Organisation, government agency or individual"/></label>
        <label>Partner type<select value={partnerForm.partnerType} onChange={e=>setPartnerForm({...partnerForm,partnerType:e.target.value})}>{["Government / public institution","Philanthropist / individual donor","Foundation / charitable trust","NGO / nonprofit organisation","Corporate / business","Development agency / multilateral","University / research institution","Community-based organisation","Other"].map(x=><option key={x}>{x}</option>)}</select></label>
        <label>Grant / partnership / project title<input required maxLength="180" value={partnerForm.title} onChange={e=>setPartnerForm({...partnerForm,title:e.target.value})} placeholder="e.g. Youth enterprise support partnership"/></label>
        <label>GDOF programme<select value={partnerForm.program} onChange={e=>setPartnerForm({...partnerForm,program:e.target.value})}><option value="">Cross-programme / not specified</option>{["Food Security & Family Support","Education & Bursaries","Youth Entrepreneurship","Employment & Livelihoods","Community Development","Emergency Relief","Animal Rescue & Welfare"].map(x=><option key={x}>{x}</option>)}</select></label>
        <label>Type of support<select value={partnerForm.supportType} onChange={e=>setPartnerForm({...partnerForm,supportType:e.target.value})}>{["Grant funding","Programme sponsorship","Co-funded project","Implementation partnership","Technical assistance","In-kind support","Research / knowledge partnership","Volunteer collaboration","Other"].map(x=><option key={x}>{x}</option>)}</select></label>
        <label>Amount / estimated value (internal)<input type="number" min="0" step="0.01" value={partnerForm.amount} onChange={e=>setPartnerForm({...partnerForm,amount:e.target.value})} placeholder="Optional"/></label>
        <label>Currency<select value={partnerForm.currency} onChange={e=>setPartnerForm({...partnerForm,currency:e.target.value})}>{["USD","KES","EUR","GBP","Other"].map(x=><option key={x}>{x}</option>)}</select></label>
        <label>Start date<input type="date" value={partnerForm.startDate} onChange={e=>setPartnerForm({...partnerForm,startDate:e.target.value})}/></label>
        <label>End date / expected completion<input type="date" value={partnerForm.endDate} onChange={e=>setPartnerForm({...partnerForm,endDate:e.target.value})}/></label>
        <label>Status<select value={partnerForm.status} onChange={e=>setPartnerForm({...partnerForm,status:e.target.value})}>{["Prospective","Under discussion","Application submitted","Awarded / confirmed","Active","Completed","On hold","Declined","Terminated"].map(x=><option key={x}>{x}</option>)}</select></label>
      </div>
      <label>Public description<textarea rows="4" maxLength="3000" value={partnerForm.publicDescription} onChange={e=>setPartnerForm({...partnerForm,publicDescription:e.target.value})} placeholder="Describe the confirmed partnership and what it supports. Only use information approved for public sharing."/></label>
      <label>Internal notes (not public)<textarea rows="3" maxLength="5000" value={partnerForm.internalNotes} onChange={e=>setPartnerForm({...partnerForm,internalNotes:e.target.value})} placeholder="Private administrative notes, follow-ups, reporting requirements, agreement references, etc."/></label>
      <label className="story-publish"><input type="checkbox" checked={partnerForm.showPublic} onChange={e=>setPartnerForm({...partnerForm,showPublic:e.target.checked})}/> Display this confirmed partnership on the public website</label>
      <p className="admin-help">Only publish a partner's name, relationship and description after permission and details have been verified. Prospective or unconfirmed discussions should remain private.</p>
      <div className="story-actions"><button disabled={partnerBusy}>{partnerBusy?"Saving…":partnerForm.id?"Save partnership changes":"Save partner / grant record"}</button>{partnerForm.id&&<button type="button" className="admin-secondary" onClick={()=>setPartnerForm({id:"",partnerName:"",partnerType:"Foundation / charitable trust",title:"",program:"",supportType:"Grant funding",amount:"",currency:"USD",startDate:"",endDate:"",status:"Active",publicDescription:"",internalNotes:"",showPublic:false})}>Cancel edit</button>}</div>
    </form>
    <h2>Partner & grant register ({partnerships.length})</h2>
    {!partnerships.length?<p className="admin-muted">No partner or grant records have been added yet.</p>:<div className="admin-table-wrap"><table><thead><tr><th>Partner / project</th><th>Support</th><th>Duration</th><th>Status</th><th>Website</th><th>Actions</th></tr></thead><tbody>{partnerships.map(item=><tr key={item.id}><td><b>{item.partnerName}</b><small>{item.title}</small></td><td>{item.supportType}<small>{item.program||"Cross-programme"}</small></td><td>{item.startDate||"—"}<small>to {item.endDate||"Open-ended"}</small></td><td>{item.status}</td><td>{item.showPublic?"Public":"Private"}</td><td><div className="story-actions"><button type="button" className="admin-secondary" onClick={()=>editPartnership(item)}>Edit</button><button type="button" className="admin-danger" disabled={partnerBusy} onClick={()=>deletePartnership(item.id)}>Delete</button></div></td></tr>)}</tbody></table></div>}
  </section>}
  {tab==="Media library" && <section className="admin-panel admin-media">
    <p className="admin-intro">Upload and manage approved GDOF photographs. Supported formats: JPG, PNG, WebP and GIF. Maximum file size: 8 MB.</p>
    <div className="media-upload"><label className="media-upload-button">＋ Upload image<input type="file" accept="image/jpeg,image/png,image/webp,image/gif" onChange={uploadMedia} disabled={mediaBusy}/></label><button className="admin-secondary" type="button" onClick={loadMedia} disabled={mediaBusy}>Refresh library</button><span>{mediaFiles.length} image{mediaFiles.length===1?"":"s"}</span></div>
    {mediaBusy&&<p className="admin-muted">Working…</p>}
    {!mediaBusy&&mediaFiles.length===0?<p className="admin-muted">No images uploaded yet. Upload your first GDOF photograph to get started.</p>:<div className="media-grid">{mediaFiles.map(file=><article className="media-card" key={file.key}><a href={file.url} target="_blank" rel="noreferrer">{file.mediaType==="video"?<video src={file.url} muted preload="metadata"/>:<img src={file.url} alt="GDOF media" loading="lazy"/>}</a><small>{file.key.split("/").pop()}</small><div><button type="button" className="admin-secondary" onClick={()=>{navigator.clipboard?.writeText(new URL(file.url,window.location.origin).href);setNotice("Image URL copied.");}}>Copy URL</button><button type="button" className="admin-danger" onClick={()=>deleteMedia(file.key)} disabled={mediaBusy}>Delete</button></div></article>)}</div>}
    <p className="admin-help">Uploaded images are stored privately in the GDOF R2 bucket and delivered through the website. Deleting an image breaks any page or document that uses its URL.</p>
  </section>}
  {tab==="Enquiries" && <section className="admin-panel"><h2>Contact submissions</h2>{data.enquiries.length===0?<p className="admin-muted">No enquiries have been received yet.</p>:<div className="admin-table-wrap"><table><thead><tr><th>Received</th><th>Sender</th><th>Subject / message</th><th>Status</th></tr></thead><tbody>{data.enquiries.map(x=><tr key={x.id}><td>{new Date(x.created_at).toLocaleString()}</td><td><b>{x.name}</b><small>{x.email}</small></td><td><b>{x.subject}</b><p>{x.message}</p></td><td><select value={x.status} onChange={e=>setMessageStatus(x.id,e.target.value)}><option value="new">New</option><option value="in_progress">In progress</option><option value="resolved">Resolved</option></select></td></tr>)}</tbody></table></div>}</section>}
  {tab==="Finance Centre" && <><section className="admin-panel"><h2>Stripe withdrawals</h2><p className="admin-muted">Payouts are recorded automatically when Stripe sends payout events to the GDOF webhook. Add the payout event types in Stripe Workbench to activate this feed.</p>{financeBusy?<p>Loading financial records…</p>:finance.payouts.length===0?<p>No Stripe payouts have been received by the webhook yet.</p>:<div className="admin-table-wrap"><table><thead><tr><th>Created</th><th>Payout ID</th><th>Amount</th><th>Status</th><th>Arrival date</th><th>Destination</th><th>Failure details</th></tr></thead><tbody>{finance.payouts.map(x=><tr key={x.id}><td>{new Date(x.created_at).toLocaleString()}</td><td>{x.id}</td><td>{(x.amount_cents/100).toFixed(2)} {String(x.currency||"usd").toUpperCase()}</td><td>{x.status}</td><td>{x.arrival_date?new Date(x.arrival_date).toLocaleDateString():"—"}</td><td>{x.destination||"—"}</td><td>{[x.failure_code,x.failure_message].filter(Boolean).join(" · ")||"—"}</td></tr>)}</tbody></table></div>}</section>
  <section className="admin-panel"><h2>Record expenditure and purpose</h2><p className="admin-muted">Record what funds were used for. A Stripe payout is a transfer to the bank, not proof that the funds have already been spent.</p><form className="admin-add-form" onSubmit={saveExpense}><label>Amount<input type="number" min="0.01" step="0.01" required value={expenseForm.amount} onChange={e=>setExpenseForm({...expenseForm,amount:e.target.value})}/></label><label>Currency<select value={expenseForm.currency} onChange={e=>setExpenseForm({...expenseForm,currency:e.target.value})}><option>USD</option><option>KES</option><option>EUR</option><option>GBP</option></select></label><label>Date<input type="date" required value={expenseForm.expense_date} onChange={e=>setExpenseForm({...expenseForm,expense_date:e.target.value})}/></label><label>Programme / category<select required value={expenseForm.programme} onChange={e=>setExpenseForm({...expenseForm,programme:e.target.value})}><option value="">Choose a programme</option><option>Food Security & Family Support</option><option>Education & Bursaries</option><option>Youth Entrepreneurship</option><option>Employment & Livelihoods</option><option>Community Development</option><option>Emergency Relief</option><option>Animal Rescue & Welfare</option><option>Administration & Operations</option><option>Fundraising</option><option>Other charitable activity</option></select></label><label>Reason / purpose<textarea required maxLength="1000" value={expenseForm.purpose} onChange={e=>setExpenseForm({...expenseForm,purpose:e.target.value})} placeholder="Explain what the money was used for and why."/></label><label>Recipient / supplier<input value={expenseForm.recipient} onChange={e=>setExpenseForm({...expenseForm,recipient:e.target.value})} maxLength="180"/></label><label>Payment method<select value={expenseForm.payment_method} onChange={e=>setExpenseForm({...expenseForm,payment_method:e.target.value})}><option>Bank transfer</option><option>Cash</option><option>Card</option><option>Mobile money</option><option>Other</option></select></label><label>Transaction / receipt reference<input value={expenseForm.reference} onChange={e=>setExpenseForm({...expenseForm,reference:e.target.value})} maxLength="180"/></label><button disabled={financeBusy}>{financeBusy?"Saving…":"Save expenditure record"}</button></form></section>
  <section className="admin-panel"><h2>Expenditure register</h2>{finance.expenses.length===0?<p>No expenditure has been recorded yet.</p>:<div className="admin-table-wrap"><table><thead><tr><th>Date</th><th>Purpose</th><th>Programme</th><th>Recipient</th><th>Amount</th><th>Payment method</th><th>Reference</th><th>Entered by</th></tr></thead><tbody>{finance.expenses.map(x=><tr key={x.id}><td>{x.expense_date}</td><td>{x.purpose}</td><td>{x.programme}</td><td>{x.recipient||"—"}</td><td>{(x.amount_cents/100).toFixed(2)} {x.currency}</td><td>{x.payment_method}</td><td>{x.reference||"—"}</td><td>{x.entered_by}</td></tr>)}</tbody></table></div>}</section></>}
  {tab==="Donations" && <section className="admin-panel"><h2>Donation records</h2><p className="admin-muted">Only payments confirmed by Stripe's signed webhook should be recorded here.</p>{data.donations.length===0?<p>No confirmed donations are recorded yet.</p>:<div className="admin-table-wrap"><table><thead><tr><th>Date</th><th>Donor email</th><th>Amount</th><th>Payment status</th></tr></thead><tbody>{data.donations.map(x=><tr key={x.id}><td>{new Date(x.created_at).toLocaleString()}</td><td>{x.donor_email||"Not provided"}</td><td>{(x.amount_cents/100).toFixed(2)} {x.currency.toUpperCase()}</td><td>{x.payment_status}</td></tr>)}</tbody></table></div>}</section>}
  {tab==="Audit log" && <section className="admin-panel"><h2>Recent administrative activity</h2><p className="admin-muted">A record of important actions performed in the administration system.</p>{!data.auditLogs?.length?<p>No activity has been recorded yet.</p>:<div className="admin-table-wrap"><table><thead><tr><th>Time</th><th>Administrator</th><th>Action</th><th>Details</th></tr></thead><tbody>{data.auditLogs.map(x=><tr key={x.id}><td>{new Date(x.created_at+"Z").toLocaleString()}</td><td>{x.actor_email}</td><td><b>{x.action}</b></td><td>{x.details||"—"}</td></tr>)}</tbody></table></div>}</section>}
  {tab==="Administrators" && <><section className="admin-panel"><h2>Add an administrator</h2><form className="admin-add-form" onSubmit={addAdmin}><label>Email<input type="email" required value={newAdmin.email} onChange={e=>setNewAdmin({...newAdmin,email:e.target.value})}/></label><label>Temporary password<input type="password" minLength="12" required value={newAdmin.password} onChange={e=>setNewAdmin({...newAdmin,password:e.target.value})}/></label><label>Administrator role<select value={newAdmin.role} onChange={e=>setNewAdmin({...newAdmin,role:e.target.value})}><option value="editor">Editor</option><option value="finance">Finance</option><option value="viewer">Viewer</option><option value="super_admin">Super Admin</option></select></label><button disabled={busy}>Create account</button></form><p className="admin-help">Use a unique password of at least 12 characters. Share credentials securely and ask the new administrator to change their password after first sign-in.</p></section><section className="admin-panel"><h2>Administrator accounts</h2>{data.admins.map(a=><div className="admin-user" key={a.id}><span><b>{a.email}</b><small>{a.active?"Active":"Disabled"} · {roleLabels[a.role] || "Super Admin"} · Added {new Date(a.created_at).toLocaleDateString()}</small></span><div className="admin-user-actions"><select aria-label={"Role for "+a.email} value={a.role||"super_admin"} onChange={e=>changeAdminRole(a.id,e.target.value)}><option value="super_admin">Super Admin</option><option value="editor">Editor</option><option value="finance">Finance</option><option value="viewer">Viewer</option></select><button className="admin-secondary" onClick={()=>toggleAdmin(a.id,!!a.active)}>{a.active?"Disable":"Reactivate"}</button></div></div>)}</section></>}
  </main></div>;
}

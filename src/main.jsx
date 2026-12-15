import React, { useEffect, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import { createClient } from "@supabase/supabase-js";
import { Radio, Video, Mic, MicOff, Camera, CameraOff, MonitorUp, Youtube, Facebook, ShieldCheck, Activity, Settings, CircleHelp, Play, Square, Link2, Wifi, Menu } from "lucide-react";
import "./style.css";

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL;
const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY;
const supabase = SUPABASE_URL && SUPABASE_ANON_KEY ? createClient(SUPABASE_URL, SUPABASE_ANON_KEY) : null;

function App() {
  const videoRef = useRef(null);
  const streamRef = useRef(null);
  const [stream, setStream] = useState(null);
  const [cameraOn, setCameraOn] = useState(false);
  const [micOn, setMicOn] = useState(false);
  const [screenOn, setScreenOn] = useState(false);
  const [title, setTitle] = useState("My live broadcast");
  const [description, setDescription] = useState("");
  const [platforms, setPlatforms] = useState({ youtube: true, facebook: true });
  const [status, setStatus] = useState("Not connected");
  const [notice, setNotice] = useState("Connect a camera or use OBS to prepare your broadcast.");
  const [showSettings, setShowSettings] = useState(false);
  const [email, setEmail] = useState("");
  const [authMessage, setAuthMessage] = useState("");

  useEffect(() => { if (videoRef.current && stream) videoRef.current.srcObject = stream; }, [stream]);

  async function startCamera() {
    try {
      const media = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
      streamRef.current = media; setStream(media); setCameraOn(true); setMicOn(true);
      setNotice("Camera and microphone preview started. This is a local preview, not a live broadcast.");
    } catch (e) { setNotice("Camera access failed: " + e.message + ". Check browser permissions and HTTPS."); }
  }
  function stopMedia() {
    streamRef.current?.getTracks().forEach(t => t.stop());
    streamRef.current = null; setStream(null); setCameraOn(false); setMicOn(false); setScreenOn(false);
    setNotice("Camera and microphone stopped.");
  }
  async function shareScreen() {
    try {
      const media = await navigator.mediaDevices.getDisplayMedia({ video: true });
      setStream(old => {
        old?.getTracks().forEach(t => t.stop());
        streamRef.current = media; return media;
      });
      setScreenOn(true); setCameraOn(false);
      setNotice("Screen preview started. This does not transmit to Facebook or YouTube.");
      media.getVideoTracks()[0].addEventListener("ended", () => { setScreenOn(false); setStream(null); });
    } catch (e) { setNotice("Screen sharing was cancelled or unavailable: " + e.message); }
  }
  async function signIn() {
    if (!supabase) { setAuthMessage("Add Supabase URL and anon key in your hosting environment first."); return; }
    if (!email) { setAuthMessage("Enter your email address."); return; }
    const { error } = await supabase.auth.signInWithOtp({ email, options: { emailRedirectTo: location.origin } });
    setAuthMessage(error ? error.message : "Sign-in link sent. Check your email.");
  }
  function prepare() {
    const selected = Object.entries(platforms).filter(([,v]) => v).map(([k]) => k);
    if (!selected.length) { setNotice("Select at least one destination."); return; }
    setStatus("Setup required");
    setNotice("Broadcast not started. Configure the official platform authorization and a secure streaming relay on the server before going live. Never paste stream keys into this page.");
  }
  return <div className="app">
    <aside className="sidebar">
      <div className="brand"><div className="brandmark"><Radio size={23}/></div><div><b>GMETA</b><small>LIVE STREAM</small></div></div>
      <div className="navlabel">WORKSPACE</div>
      <div className="nav active"><Video size={18}/> Live Studio</div>
      <div className="nav" onClick={()=>setShowSettings(!showSettings)}><Settings size={18}/> Connections & settings</div>
      <div className="nav"><Activity size={18}/> Stream activity</div>
      <div className="sidebar-bottom"><ShieldCheck size={17}/> <span>Secure setup<br/><small>Keys stay server-side</small></span></div>
    </aside>
    <main className="main">
      <header><div className="mobilebrand"><Radio/> GMETA LIVE STREAM</div><div className="header-right"><span className="dot"></span> Workspace ready <button className="iconbtn" onClick={()=>setShowSettings(!showSettings)}><Settings size={18}/></button></div></header>
      <section className="welcome"><div><div className="eyebrow">BROADCAST CONTROL CENTER</div><h1>Live Studio</h1><p>Prepare a broadcast for YouTube and Facebook from one dashboard.</p></div><div className="statuspill"><span className="dot"></span>{status}</div></section>
      <section className="grid">
        <div className="panel preview-panel">
          <div className="panelhead"><div><h2><Video size={18}/> Studio preview</h2><p>Camera, microphone or screen source</p></div><span className="previewtag">LOCAL PREVIEW</span></div>
          <div className="preview">
            {stream ? <video ref={videoRef} autoPlay playsInline muted /> : <div className="empty"><div className="camera-icon"><Camera size={28}/></div><b>Your preview appears here</b><span>Start your camera or share your screen.</span></div>}
          </div>
          <div className="controls">
            <button onClick={cameraOn ? stopMedia : startCamera} className={cameraOn ? "control selected" : "control"}>{cameraOn ? <CameraOff/> : <Camera/>}{cameraOn ? "Stop camera" : "Start camera"}</button>
            <button onClick={()=>setMicOn(!micOn)} className="control">{micOn ? <Mic/> : <MicOff/>}{micOn ? "Mic on" : "Mic off"}</button>
            <button onClick={shareScreen} className="control"><MonitorUp/> Share screen</button>
          </div>
          <div className="notice"><i></i>{notice}</div>
        </div>
        <div className="panel setup-panel">
          <div className="panelhead"><div><h2><Radio size={18}/> Broadcast setup</h2><p>Choose destinations and details</p></div></div>
          <label>STREAM TITLE</label><input value={title} onChange={e=>setTitle(e.target.value)} placeholder="Enter broadcast title"/>
          <label>DESCRIPTION</label><textarea value={description} onChange={e=>setDescription(e.target.value)} placeholder="Tell viewers what this stream is about" rows="3"/>
          <label>DESTINATIONS</label>
          <div className="platform" onClick={()=>setPlatforms(p=>({...p,youtube:!p.youtube}))}><div className="platform-icon yt"><Youtube/></div><div><b>YouTube Live</b><small>Connect with Google authorization</small></div><span className={"toggle "+(platforms.youtube?"on":"")}></span></div>
          <div className="platform" onClick={()=>setPlatforms(p=>({...p,facebook:!p.facebook}))}><div className="platform-icon fb"><Facebook/></div><div><b>Facebook Live</b><small>Requires Meta app permissions</small></div><span className={"toggle "+(platforms.facebook?"on":"")}></span></div>
          <button className="primary" onClick={prepare}><Play size={17}/> Prepare broadcast</button>
          <p className="fineprint"><ShieldCheck size={14}/> No stream keys are collected or stored in this browser.</p>
        </div>
      </section>
      {showSettings && <section className="panel settings"><div className="panelhead"><div><h2><Settings size={18}/> Connections & settings</h2><p>Set up your account service and broadcast source</p></div></div>
        <div className="settings-grid"><div><h3>Supabase authentication</h3><p>Optional email sign-in for saved settings and history.</p><input type="email" value={email} onChange={e=>setEmail(e.target.value)} placeholder="Your email"/><button className="secondary" onClick={signIn}>Send sign-in link</button>{authMessage&&<small className="message">{authMessage}</small>}</div>
        <div><h3>OBS Studio</h3><p>Use OBS with a supported server-side RTMP ingest and relay. Configure ingest URLs and destination credentials on the server, never in frontend code.</p><a href="https://obsproject.com/" target="_blank" rel="noreferrer">Get OBS Studio ↗</a></div>
        <div><h3>Platform API setup</h3><p>YouTube Data API / Live Streaming API and Meta Live Video permissions must be configured and approved. OAuth secrets belong in backend environment variables.</p><a href="https://developers.google.com/youtube/v3/live" target="_blank" rel="noreferrer">YouTube API guide ↗</a><br/><a href="https://developers.facebook.com/" target="_blank" rel="noreferrer">Meta for Developers ↗</a></div></div>
      </section>}
      <section className="bottom-grid"><div className="panel mini"><h3><Wifi size={17}/> Stream health</h3><p>Waiting for a configured streaming relay.</p><div className="healthrow"><span>Ingest</span><b>Not connected</b></div><div className="healthrow"><span>Destinations</span><b>Not authorized</b></div></div><div className="panel mini"><h3><ShieldCheck size={17}/> Security checklist</h3><p>Before broadcasting:</p><div className="check">✓ Use HTTPS for camera access</div><div className="check">✓ Keep stream keys on the server</div><div className="check">✓ Confirm platform authorization</div></div></section>
      <footer>GMETA LIVE STREAM <span>Starter build · Free-tier friendly</span></footer>
    </main>
  </div>
}
createRoot(document.getElementById("root")).render(<App/>);


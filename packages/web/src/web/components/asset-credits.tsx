import {useState} from "react";
import {weapons} from "../game/weapons";
import {assetsFor,modelLabel,type AssetCredit} from "../game/assets";
function Credit({asset}:{asset:AssetCredit}) {
  return <div className="asset-credit"><a href={asset.source} target="_blank" rel="noreferrer">{asset.identity}</a><span>{asset.author}</span><a href={asset.licenseUrl} target="_blank" rel="noreferrer">{asset.license}</a><small>{asset.changes}</small><a href={asset.path} download>Download licensed asset</a></div>;
}
export function AssetCredits() {
  const [filter,setFilter]=useState("All slots");
  const counts={downloaded:weapons.filter(w=>assetsFor(w).model).length,textured:weapons.filter(w=>assetsFor(w).model?.detail==="Textured").length,photos:weapons.filter(w=>assetsFor(w).photo).length};
  const visible=weapons.filter(w=>filter==="Missing 3D"?!assetsFor(w).model:filter==="Missing detailed 3D"?assetsFor(w).model?.detail!=="Textured":filter==="Missing photos"?!assetsFor(w).photo:true);
  return <section className="panel asset-status-panel">
    <div className="panel-heading"><span>ASSET COVERAGE & LICENSES</span><a href="/data/asset-status.json" download>Download status sheet</a></div>
    <div className="asset-summary"><div><b>{counts.downloaded}/{weapons.length}</b><span>Downloaded 3D weapons</span></div><div><b>{counts.textured}/{weapons.length}</b><span>Detailed textured 3D weapons</span></div><div><b>{counts.photos}/{weapons.length}</b><span>Real-photo references</span></div></div>
    <p className="hint asset-explainer">{weapons.length} licensed detailed textured 3D models. Only detailed models are included; no low-poly weapon substitutes. Generic and inspired source models are labeled, not presented as exact manufacturer replicas. Nail guns, flamethrowers, attachments and all gameplay values/effects are simulated. The flamethrower uses the sandbox firing mechanic, not a realistic flame stream.</p>
    <div className="asset-filters">{["All slots","Missing 3D","Missing detailed 3D","Missing photos"].map(f=><button key={f} className={filter===f?"active":""} onClick={()=>setFilter(f)}>{f}</button>)}</div>
    <div className="asset-list">{visible.map(w=>{
      const {model,photo}=assetsFor(w);
      return <details key={w.id}><summary><b>{String(w.slot).padStart(2,"0")} / {w.name}<small>{w.kind}</small></b><span>{modelLabel(w)}</span><span>{photo ? photo.match==="family"?"Family photo":"Real photo" : "Photo missing"}</span></summary><div className="credit-grid"><div><h4>3D model</h4>{model?<Credit asset={model}/>:<p>No verified freely licensed model integrated. Procedural fallback only.</p>}</div><div><h4>Photo</h4>{photo?<Credit asset={photo}/>:<p>No verified reusable real photo integrated. Schematic illustration only.</p>}</div></div></details>;
    })}</div>
    <p className="hint asset-explainer">Photo adaptations retain their listed source licenses. Model licenses apply to those assets, not the whole application. CC0 pack conversions: <a href="https://github.com/BoQsc/cc0-guns-explosives-pack-glb" target="_blank" rel="noreferrer">BoQsc repository</a>.</p>
  </section>;
}
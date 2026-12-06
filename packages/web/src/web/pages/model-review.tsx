import {useState} from "react";
import {ModelPreview} from "../components/model-preview";
import {weapons,defaultLoadout} from "../game/weapons";
import {assetsFor} from "../game/assets";
import "./model-review.css";
const candidate=weapons.find(w=>w.name==="Six-shot Revolver")!;
const asset=assetsFor(candidate).model!;
const choices=[...weapons.filter(w=>w.name==="AK47"||w.name==="M4A1"),candidate];
export default function ModelReview(){
 const [selected,setSelected]=useState(2);const weapon=choices[selected]!;const isCandidate=selected===2;
 return <main className="review-page">
  <header><a href="/">← Back to shooting range</a><span>DETAILED MODELS ONLY</span></header>
  <section className="review-intro"><p className="review-kicker">WEAPON EXPANSION · QUALITY PREVIEW</p><h1>Detail comes first.</h1><p>The simplified custom samples have been withdrawn. Inspect this textured imported revolver against your existing AK47 and M4A1. The approved revolver is now available in the locker, workbench and range.</p></section>
  <div className="review-layout"><nav aria-label="Preview models">{choices.map((w,i)=><button key={w.id} className={i===selected?"active":""} onClick={()=>setSelected(i)}><strong>{w.name}</strong><span>{i<2?"Existing detailed import":"Approved detailed import"}</span></button>)}</nav><section className="review-stage"><div className="review-title"><div><p>{isCandidate?"APPROVED ADDITION":"EXISTING REFERENCE"}</p><h2>{weapon.name}</h2></div><span>{selected+1} / 3</span></div><ModelPreview weapon={weapon} loadout={defaultLoadout} assetOverride={isCandidate?asset:undefined}/><p className="review-detail">{isCandidate?candidate.description:"Unchanged licensed detailed textured model from the current locker."}</p></section></div>
  <footer><strong>Quality over quantity</strong><p>Only detailed modeled weapons with authored textures qualify. Bows and crossbows are still requested, but no suitable additions are verified yet. {weapons.length} detailed textured models are now available.</p>{isCandidate&&<p>Revolver by <a href={asset.source} target="_blank" rel="noreferrer">loafbrr_1 / OpenGameArt</a> · CC0 1.0 · 1K color, normal and metallic/roughness textures. Converted for web use; detached ammunition props omitted.</p>}</footer>
 </main>;
}

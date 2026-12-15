import {pathToBezier as bez} from './lottie-path.ts';
import {ANIMATION_FRAMES, ANIMATION_FPS, ANIMATION_SECONDS, easing, sampleTrack, svgSpline} from './animation-timing.ts';
import {validHex,mix,contrast} from './front-paints.ts';
import type {Channel, InkLayer, InkPath, Motion, Point, PortraitSpec} from './portrait-types.ts';
import {poses} from './front-motion.ts';
import {supportsHairAccessory} from './v1-options.ts';
// Original front-facing Orbit Pals portrait study (256-unit grid).
// Keep facial and garment silhouettes separate so both export and animation
// use the same paths; no source paths or cropped artwork are embedded.
const defaults: PortraitSpec={hair:0,hairAccessory:0,headwear:0,eyes:0,brows:0,nose:0,mouth:0,wear:0,beard:0,moustache:0,top:0,earring:0,mode:'ink',palette:0,skinTone:-1,hairTone:-1,outfitTone:-1,bg:'#F5F1E8',frame:'square',motion:'curious'};
const roundHead = {face:'M73 88 C70 63 92 42 122 42 C152 40 182 55 186 83 L186 121 C186 143 165 156 144 159 Q126 162 107 158 C87 154 71 142 72 121 Z',seam:'186 121',left:'72 121',bottom:160} as const;
// The beard uses the exact lower path of the chosen face.
function beardContour({face,seam,left}: typeof roundHead,variant: number){
  const jaw=face.slice(face.indexOf('L'+seam)+seam.length+1,-2).trim();
  const top=variant===1
   ?'C74 120 75 114 77 111 Q81 115 81 120 Q86 124 90 128 L101 132 Q108 134 113 130 Q120 126 128 128 Q136 126 143 130 Q155 135 169 126 Q176 122 177 116 Q180 112 182 111 Q185 113 '
   :'C79 122 82 128 91 130 Q104 135 116 130 Q122 128 127 130 Q134 127 140 131 Q154 136 166 130 Q177 126 182 120 Q184 117 ';
  return `M${left} ${top}${seam} ${jaw} Z`;
}
const neckShade=(low: number)=>`M111 151 L145 150 L145 ${Math.min(low+2,172)} Q131 ${Math.min(low+9,178)} 111 ${Math.min(low+9,177)} Z`;
const hair=[
{f:'M70 111 C63 103 60 91 62 78 C61 66 66 56 74 49 C85 38 100 29 117 29 C130 28 143 32 155 29 C169 27 179 31 183 42 C195 51 202 64 202 79 Q198 102 188 112 Q184 113 183 107 C181 93 176 82 170 73 C152 83 125 83 97 72 Q93 90 81 99 Q76 105 75 112 Q72 116 70 111 Z', strands:'M64 92 Q59 68 71 54 M201 87 Q203 63 186 47'},
{f:'M68 116 C57 109 61 91 65 70 Q70 41 100 33 C128 23 159 31 177 48 C194 62 195 93 188 113 Q184 116 183 111 Q179 103 170 98 C151 89 142 81 129 68 Q115 83 94 92 Q81 102 75 113 Q72 116 68 116 Z',strands:'M69 75 Q75 55 91 45'},
// Long side part: a continuous sheet behind the neck and shoulders, not front locks.
{back:'M65 91 C69 70 94 60 125 60 C160 59 185 70 193 94 C199 114 193 135 199 156 C204 176 213 190 215 211 Q216 221 210 230 Q197 232 184 228 C157 237 137 237 115 233 C93 237 68 234 48 229 Q42 226 44 215 C45 198 54 177 58 155 C63 132 58 109 65 91 Z',
 f:'M72 132 Q63 130 63 115 C57 94 61 70 72 54 C87 33 111 23 135 27 C158 27 178 40 191 58 C200 72 202 95 195 116 Q193 123 188 133 Q184 135 183 128 C184 114 179 99 170 86 Q157 69 144 60 C122 62 102 73 91 89 C81 103 77 117 77 129 Q76 133 72 132 Z',
 strands:'M72 116 C66 88 76 63 94 50 Q101 44 111 40 M155 46 Q176 57 185 77',
 drape:'M65 129 C65 156 59 180 54 201 M193 140 C197 164 205 187 208 211'},
{f:'M69 114 Q57 104 61 92 C53 83 55 73 64 67 Q59 53 70 47 C70 37 88 34 97 37 Q108 26 119 33 Q133 26 146 34 Q163 23 174 38 C192 35 199 48 194 58 C205 65 206 77 197 83 Q203 94 195 104 Q190 111 185 112 Q182 101 173 93 Q173 79 165 74 Q156 84 146 76 Q135 84 124 75 Q115 82 103 76 Q96 89 83 99 Q77 105 74 113 Q72 116 69 114 Z',strands:'M66 61 Q65 51 77 48 M185 44 Q194 48 191 58'},
{f:'M68 115 Q59 102 61 85 C58 67 70 50 88 41 Q101 25 123 26 C146 25 165 32 180 44 C198 57 201 72 197 89 Q194 104 188 111 Q184 116 182 111 Q181 103 176 93 C159 81 141 73 116 65 C110 80 99 88 83 101 Q78 107 75 113 Q72 117 68 115 Z',
braid:[
 'M71 99 C80 105 85 118 89 130 C95 140 97 153 92 160 C86 165 78 162 73 157 C66 149 64 136 66 123 Q67 110 71 99 Z',
 'M72 155 C79 153 91 157 95 166 C99 178 93 187 86 188 C78 188 72 184 69 177 C66 170 68 161 72 155 Z',
 'M73 177 C78 173 88 180 91 187 C94 195 88 202 83 205 C76 205 70 199 68 192 Q65 182 73 177 Z',
 'M75 201 Q81 199 85 204 C87 211 82 219 76 223 C71 226 64 224 62 221 C68 221 69 216 66 212 C65 208 68 204 75 201 Z'
],strands:'M64 85 Q64 67 77 56 M184 52 Q198 63 200 80'},
null,
// Mira: uneven soft fringe, broad waves and staggered tips instead of a blunt curtain.
{back:'M63 194 C54 195 49 190 52 181 C56 170 47 161 52 150 C56 139 61 135 59 124 C55 112 61 93 68 86 C96 67 161 65 187 84 Q197 95 197 114 C198 127 207 137 205 148 C203 159 196 167 201 176 Q207 187 199 196 Q194 199 187 195 Q189 202 182 202 C174 199 174 188 174 184 Q170 170 154 161 L108 158 C92 165 87 177 84 190 C82 199 72 202 69 195 Q65 201 59 199 Z',f:'M66 116 C57 108 55 87 63 66 C71 46 83 35 109 31 C128 25 149 28 167 35 C192 45 201 66 197 91 Q195 105 187 113 Q184 116 182 111 Q179 105 173 103 Q170 96 168 86 C163 89 157 90 152 88 Q150 87 148 84 C144 86 140 90 133 89 Q128 89 127 86 C123 89 115 91 110 88 L107 85 Q104 90 99 92 Q93 93 92 89 Q87 104 79 107 Q76 110 74 115 Q70 117 66 116 Z',strands:'M60 145 C63 139 65 135 64 130 M59 177 Q63 165 61 159 M193 146 C193 155 186 164 189 176 M182 48 Q194 62 195 77'},
// Twin buns: gathered at different heights, with the ties buried in the crown.
{back:'M76 77 C67 67 67 61 67 56 C57 53 54 46 56 39 C55 32 60 26 66 25 C69 20 77 19 83 22 C91 22 97 27 98 33 Q101 41 96 48 C115 33 145 32 164 45 C162 39 165 33 171 31 C175 26 183 26 186 29 C195 30 201 35 201 42 C205 49 200 59 189 64 Q184 74 184 82 Z',f:'M71 113 C59 97 63 75 75 58 C91 33 121 27 147 32 Q177 36 190 61 Q200 89 188 111 Q184 116 182 111 Q180 97 170 91 C149 92 131 78 124 68 Q112 89 93 96 Q83 98 76 112 Q74 116 71 113 Z',strands:'M64 37 Q68 28 79 29 M178 34 Q189 33 195 42 M81 62 Q92 47 108 44 M163 45 Q176 49 183 61'},
 // Loose waves: side-swept part with long, staggered S-curves, not a second scalloped fringe.
 {back:'M67 90 C84 67 165 66 187 87 C198 99 194 115 201 129 C208 145 194 154 196 167 Q198 179 190 185 Q183 189 181 197 C173 192 178 180 170 174 C160 169 158 162 155 153 L107 151 C97 160 100 173 89 182 C77 193 89 205 75 215 Q67 220 55 217 C63 213 65 205 62 197 C56 181 64 176 67 166 C72 151 60 145 62 134 C64 121 59 105 67 90 Z',
  f:'M69 114 C59 108 59 95 60 82 C62 65 70 51 85 42 C101 31 117 30 130 34 C148 28 168 35 181 47 C195 59 202 78 196 97 Q193 109 187 114 Q181 115 179 106 C177 97 169 93 158 89 C143 84 132 73 126 62 C123 74 113 81 100 87 C88 92 82 98 75 111 Q72 116 69 114 Z',
  strands:'M72 78 C80 62 99 59 113 49 M147 48 Q177 54 184 77 M66 146 C70 156 75 164 69 177 C64 186 70 196 70 202 M193 132 C200 145 188 153 189 164'},
 // Mohawk: one continuous crest with a broad rooted hairline and cropped sides.
 {f:'M106 56 C107 46 105 35 107 27 Q109 20 114 17 L115 23 Q120 14 127 13 L126 19 Q134 10 143 11 L139 18 Q146 13 154 16 Q150 22 149 29 C154 33 153 46 151 54 Q149 66 139 71 Q130 76 121 72 C112 70 106 64 106 56 Z',
  strands:'M115 61 C112 53 115 37 119 29 M126 64 C123 53 128 36 135 25 M140 62 Q146 53 145 38', crest:true},
 // Emo: a single solid fringe passes in front of one eye.
 {f:'M71 103 C61 97 60 85 64 67 C70 45 87 33 110 29 C127 24 146 27 158 33 C176 31 194 45 198 62 C201 76 194 88 187 98 Q180 101 178 109 C175 105 174 98 171 93 C167 82 157 75 148 70 Q141 89 133 100 C122 112 104 123 88 128 Q87 128 88 125 Q91 120 94 115 C89 118 84 120 80 120 Q78 120 80 117 Q84 111 83 107 Q77 107 71 103 Z',
  strands:'M75 85 C77 66 88 54 109 49 M143 58 Q132 84 119 97 M188 70 Q187 82 178 92',overFace:true},
 // Afro: a full round silhouette with tight, small coils and a soft natural hairline.
 {f:'M69 112 C59 113 53 108 52 102 C43 99 43 90 47 85 C41 79 44 70 48 66 C45 59 49 51 56 49 C56 41 62 35 69 35 C71 27 79 23 86 25 C90 18 99 16 106 19 C111 13 120 11 127 15 C134 11 143 13 148 16 C155 13 164 17 168 22 C176 20 183 25 187 31 C195 32 201 38 201 44 C210 47 213 54 210 60 C216 64 218 71 213 77 C219 83 217 91 211 96 C212 104 205 109 198 109 C194 116 188 117 184 113 Q181 106 179 100 Q174 99 174 94 Q168 97 164 92 Q158 96 153 91 Q147 96 142 91 Q135 95 130 90 Q124 94 119 90 Q113 95 108 91 Q101 96 98 92 Q92 97 88 94 Q86 99 81 101 Q77 106 75 111 Q72 115 69 112 Z',
  strands:'M61 62 C58 57 63 53 67 56 M76 44 C73 39 79 35 83 38 M100 35 C101 29 108 28 110 33 M129 30 C132 26 138 28 139 33 M156 34 C160 30 166 32 167 36 M183 44 C186 40 192 43 192 47 M195 72 C199 68 204 70 203 76 M84 70 C83 64 89 63 92 67 M115 62 C115 57 121 55 124 59 M139 74 C143 69 149 72 149 76 M64 85 C61 81 65 77 69 79 M189 89 C190 83 196 84 198 86', coils:true}

];
const colours=[
 ['#F3CAAB','#1C1B1D','#5969A3'],['#D89D74','#352822','#62725C'],['#E4AB89','#794834','#A75651'],['#9F674C','#1D1B1C','#506887'],
 ['#F3D6BB','#3D303B','#BA7955'],['#C28462','#27202A','#6466A4']
] as const;
const round=(x: number,y: number,a: number,b=a)=>`M${x-a} ${y} C${x-a} ${y-b*.6} ${x-a*.6} ${y-b} ${x} ${y-b} C${x+a*.6} ${y-b} ${x+a} ${y-b*.6} ${x+a} ${y} C${x+a} ${y+b*.6} ${x+a*.6} ${y+b} ${x} ${y+b} C${x-a*.6} ${y+b} ${x-a} ${y+b*.6} ${x-a} ${y} Z`;
const presets=[
 {name:'Ellis',hair:0,wear:1,top:0,earring:0,bg:'#F5F1E8'},
 {name:'June',hair:1,earring:1,top:1,nose:1,brows:1,bg:'#F5F1E8'},
 {name:'Miles',hair:3,beard:1,wear:2,top:4,bg:'#F5F1E8'},
 {name:'Inez',hair:2,earring:2,top:2,mouth:1,bg:'#F5F1E8'},
 {name:'Rory',hair:4,wear:3,top:3,earring:0,bg:'#F5F1E8'},
 {name:'Beau',hair:5,beard:2,top:5,mouth:2,bg:'#F5F1E8'},
 {name:'Mira',hair:6,earring:0,top:3,brows:1,bg:'#F5F1E8'},
 {name:'Amal',hair:7,wear:0,headwear:1,top:5,bg:'#F5F1E8'}
] as const;
export function portraitPaint(opt: Partial<PortraitSpec>){
 const o={...defaults,...opt}, [s,h,c]=colours[o.palette%colours.length]??colours[0];
 const hair=validHex(o.hairHex)||colours[o.hairTone]?.[1]||h;
 return {hair,headwear:validHex(o.headwearHex)||(o.headwear===2?'#AD343D':o.headwear===3?'#68727A':colours[o.outfitTone]?.[2]||c),beard:validHex(o.beardHex)||hair,skin:validHex(o.skinHex)||colours[o.skinTone]?.[0]||s,brow:validHex(o.browHex)||mix(hair,'#191919',.38),shirt:validHex(o.shirtHex)||colours[o.outfitTone]?.[2]||c};
}
function scene(opt: Partial<PortraitSpec>): InkLayer[]{
 const o={...defaults,...opt}, ink=o.mode==='ink', paint=portraitPaint(o);
 const black='#191919', white='#FFFFFF', skin=ink?white:paint.skin, hairColor=ink?black:paint.hair, cloth=ink?black:paint.shirt;
 const strandInk=ink?black:mix(hairColor,black,.56);
 const veilColour=ink?black:paint.headwear, veilAccent=contrast(veilColour);
 const beardInk=ink?black:paint.beard, browInk=ink?black:paint.brow, beardAccent=mix(beardInk,contrast(beardInk),.23);
 const layers: InkLayer[]=[]; const group=(name: string,paths: InkPath[],parent: string | null=null,anchor: Point=[0,0],motion: Motion={})=>layers.push({name,paths,parent,anchor,motion});
 const K=(d: string,fill=black)=>({d,fill,stroke:'none',width:0}),L=(d: string,width=1.2,stroke=black)=>({d,fill:'none',stroke,width});
 const S=(d: string,fill=white,width=2.22,stroke=black)=>({d,fill,stroke,width});
 const hat=o.headwear===2||o.headwear===3;
 const hr=hat?undefined:hair[o.hair], veil=o.headwear===1;
 const headProfile=roundHead;
 const {face:fullFace,bottom:lowJaw}=headProfile;
 const shade=ink?black:mix(skin,'#522F2B',.44);
 const body='M50 272 L50 253 C50 227 56 200 75 184 C89 173 103 171 111 166 L145 166 C160 171 174 174 187 185 C205 200 209 229 208 253 L208 272 Z';
 const bod='Torso', head='Head', headAnchor:Point=[128,156];
 const beat=poses[o.motion]??{};
 if(!o.transparent)group('Background',[K('M0 0 L256 0 L256 256 L0 256 Z',o.bg)]);
 group(bod,[],null,[128,256],beat.torso??{});
 const hairDetail=ink?'#545454':mix(hairColor,contrast(hairColor),.27);
 if(hr?.drape&&hr.back&&!veil){
  // Same head motion, painted below the torso so the shoulder silhouette stays in front.
  group('Hair back',[S(hr.back,hairColor,1.35),L(hr.drape,1.1,hairDetail)],bod,headAnchor,beat.head??{});
 }
 const bodyDark=[1,3,4,6,8].includes(o.top);
 const shirtFill=ink?(bodyDark?cloth:white):cloth,shirtMark=ink?(bodyDark?white:black):contrast(shirtFill);
 const shoulderEdge=ink&&bodyDark&&hr?.drape&&!veil
  ?[L('M64 196 Q79 178 106 172 M150 170 Q182 178 194 196',1.05,'#656565')]:[];
 group('Shirt',[S(body,shirtFill),...shoulderEdge],bod);
 group('Neck',[S('M111 147 Q129 154 145 148 L145 173 C140 180 117 181 111 174 Z',skin,2.05),K(neckShade(lowJaw),shade)],bod);
 if(o.top===0||o.top===2){
  const pts: Point[]=[[73,202],[85,190],[106,197],[132,190],[157,193],[181,199],[88,224],[117,217],[144,222],[169,223],[190,238],[108,244],[151,244],[71,240]];
  const deco=pts.map(([x,y])=>o.top===0?K(round(x,y,3.8,4.7),shirtMark):L(`M${x-4} ${y-3} L${x+4} ${y+3} M${x+3} ${y-4} L${x-3} ${y+4} M${x-5} ${y} L${x+5} ${y}`,1.7,shirtMark));
  group('Print',deco,bod);
 }else if(o.top===1)group('Crescent',[K('M137 197 C128 199 124 208 126 215 C129 224 137 227 143 224 C135 235 117 232 112 221 C104 205 121 192 137 197 Z',white)],bod);
 else if(o.top===3)group('Stripes',[K('M68 191 Q125 209 192 191 L198 204 Q125 221 61 204 Z',white),K('M55 220 Q128 237 205 221 L207 233 Q134 247 53 232 Z',white)],bod);
 else if(o.top===4)group('Lapel',[
  K('M108 175 Q129 186 149 175 L139 274 L117 274 Z',white),
  L('M106 177 L86 192 L97 201 L92 211 L111 258 M150 177 L172 192 L160 201 L165 211 L145 258',1.55,shirtMark)
 ],bod);
 if(o.top===6)group('Hoodie',[
  S('M89 184 Q87 175 109 170 Q126 178 146 170 Q167 175 167 184 Q153 197 128 205 Q106 197 89 184 Z',ink?black:mix(cloth,black,.21),1.55),
  L('M99 181 Q112 193 128 197 Q145 191 158 180 M113 193 L111 216 M144 192 L146 214 M106 237 Q102 249 91 255 L165 255 Q155 247 150 237',1.65,shirtMark),
  K(round(113,193,2),shirtMark),K(round(144,192,2),shirtMark)
 ],bod);
 else if(o.top===7)group('Button-up shirt',[
  S('M109 171 Q128 184 147 171 L153 178 L143 195 L128 184 L113 195 L103 178 Z',ink?white:mix(cloth,white,.22),1.7),
  L('M128 184 L128 272 M150 211 L172 211 L172 227 Q161 236 150 227 Z',1.5,shirtMark),
  ...[203,224,244].map(y=>K(round(133,y,1.8),shirtMark))
 ],bod);
 else if(o.top===8)group('Turtleneck',[
  S('M108 156 Q127 167 148 156 L149 169 Q146 178 142 183 Q128 188 114 182 Q109 175 108 156 Z',shirtFill,1.65),
  L('M115 164 L117 178 M121 168 L122 181 M128 169 L128 182 M135 168 L134 181 M142 164 L139 178',1.24,shirtMark)
 ],bod);
 else if(o.top===9)group('Overalls',[
  S('M83 182 L96 175 L110 212 L146 212 L160 175 L173 182 L161 218 L163 272 L94 272 L95 218 Z',ink?black:mix(cloth,black,.41),1.65),
  K(round(102,213,3.1),ink?white:'#F5CF81'),K(round(154,213,3.1),ink?white:'#F5CF81'),
  L('M113 226 L143 226 L143 239 Q129 249 113 239 Z',1.5,white)
 ],bod);
 group('Collar & sleeves',[
  ...o.top>=6?[]:o.top===4?[L('M111 176 Q128 187 145 176',1.45,black)]:[
   L('M107 171 L106 179 C110 189 145 189 150 179 L149 171',2.15,shirtMark),
   L('M110 178 C115 185 141 185 146 178',1.1,shirtMark)
  ],
  L('M74 216 L72 272 M185 216 L187 272',1.85,shirtMark),
  ...[0,1,2].includes(o.top)?[L('M56 228 Q63 227 73 224 M186 224 Q194 228 203 229',1.7,shirtMark)]:[]
 ],bod);
 group(head,[],bod,headAnchor,beat.head??{});
 if(veil)group('Hijab back',[S('M59 187 C55 174 67 151 64 131 C62 114 63 87 69 68 C75 42 100 27 128 28 C157 27 182 43 189 68 Q196 92 192 120 C189 146 200 165 202 187 Q174 197 146 179 C128 191 91 198 59 187 Z',veilColour)],head);
 else if(hr?.back&&!hr.drape)group('Hair back',[S(hr.back,hairColor,1.35)],head);
 if(hr?.braid&&!veil)group('Braid', [
  ...hr.braid.map(d=>K(d,hairColor)),
  L('M70 143 Q71 154 79 159 M90 159 Q94 168 87 177 M71 177 Q70 188 78 195',1.18,ink?white:mix(hairColor,contrast(hairColor),.28)),
  L('M72 198 Q79 203 86 198',1.75,ink?white:mix(hairColor,contrast(hairColor),.28))
 ],head);
 group('Face',[S(fullFace,skin,2.14)],head);
 if([1,2].includes(o.beard)&&!veil){
  const beard=beardContour(headProfile,o.beard);
  const edge=`M112 ${lowJaw-.1} Q128 ${lowJaw+3.25} 144 ${lowJaw-.1}`;
  const hairlines='M91 134 Q92 136 94 137 M96 140 Q98 142 99 143 M105 138 Q106 140 107 141 M110 147 Q112 149 113 149 M117 152 L119 154 M128 154 L128 156 M139 150 L138 152 M148 145 L146 147 M155 137 L153 140 M161 142 L159 144 M169 134 L167 137';
  group('Beard',[K(beard,beardInk),L(edge,.76,skin),L(hairlines,.91,beardAccent)],head);
 }
 if(o.beard===3&&!veil){
  group('Beard',[K('M118 144 Q124 147 129 145 Q135 147 141 143 Q141 150 138 155 Q132 161 127 159 Q118 156 118 144 Z',beardInk),L('M123 150 L125 153 M131 150 L131 154 M136 148 L135 151',.88,beardAccent)],head);
 }else if(o.beard===4&&!veil){
  const bristles: Point[]=[[89,132],[95,137],[99,142],[106,146],[113,149],[120,153],[128,153],[136,153],[144,150],[151,146],[158,141],[164,137],[171,132],[108,139],[151,139],[96,131],[165,130]];
  group('Beard',bristles.map(([x,y],i)=>L(`M${x} ${y} L${x+(i%2===0?1.2:-.55)} ${y+1.7}`,1.05,beardInk)),head);
 }else if(o.beard===5&&!veil){
  // Shaved follicles are cool-toned, not the solid colour of a grown beard.
  const cool=mix('#565C64',beardInk,.13);
  const soft=ink?'#E9E9E9':mix(skin,cool,.17),speckle=ink?'#777777':mix(skin,cool,.48);
  const jawShadow=beardContour(headProfile,2);
  const follicles: Point[]=[[87,132],[95,141],[105,144],[113,151],[125,149],[137,153],[147,147],[157,143],[166,134]];
  const dots=follicles.map(([x,y],i)=>K(round(x,y+(y>146?(lowJaw-160)*.55:0),([.48,.65,.55][i%3]??.48)),speckle));
  group('Beard',[K(jawShadow,soft),...dots],head);
 }
 if(!veil){
  // The ear rim sits in front of the hair at the temples; back locks and braid stay behind it.
  if(hr?.f&&!hr?.overFace)group('Hair',[S(hr.f,hairColor,1.25),...(hr.strands?[L(hr.strands,hr.crest?1.2:.91,hr.crest?(ink?white:mix(hairColor,contrast(hairColor),.46)):(hr.drape||hr.coils)?hairDetail:strandInk)]:[])],head);
  if(hr?.drape){
   if(o.earring)group('Ears',[
    S('M74 121 Q65 121 65 129 Q66 137 74 135',skin,1.65),
    S('M184 121 Q192 122 193 129 Q192 137 184 135',skin,1.65)
   ],head);
  }else group('Ears',[
   S('M75 108 C67 101 56 106 53 116 C50 125 57 135 66 136 Q73 136 76 132',skin,1.96),
   S('M183 108 C191 101 201 106 204 116 C207 125 201 135 192 136 Q185 137 181 132',skin,1.96),
   L('M57 118 C58 113 63 111 68 113 Q71 115 72 119 M58 122 Q62 118 66 121',.96),
   L('M200 118 C198 113 193 111 188 113 Q186 115 185 119 M199 122 Q195 118 191 121',.96)],
  head);
  if(o.earring===1)group('Hoops',[
   L('M66 130 C54 135 60 147 68 146 Q77 144 73 136',2.55),
   L('M191 130 C204 136 198 147 190 146 Q181 144 185 136',2.55)
  ],head);
  if(o.earring===2)group('Studs',[S(round(68,133,2.7),white,1.25),S(round(190,133,2.7),white,1.25)],head);

 }else group('Hijab front',[K('M63 115 Q58 79 72 57 C84 36 101 28 127 28 C154 28 180 42 187 65 Q195 86 191 119 Q189 147 184 157 Q177 174 151 189 Q129 190 108 179 Q79 167 70 146 Q64 128 63 115 Z M79 115 C79 136 96 158 122 163 Q147 173 172 147 Q183 135 181 110 Q177 91 167 76 Q147 58 128 56 C107 55 86 73 81 97 Q79 105 79 115 Z',veilColour),L('M72 113 Q64 89 78 68 M77 144 Q94 172 126 178 M154 177 Q179 164 186 144',1.1,veilAccent)],head);
 const browLeft=o.brows===1?'M92 98 C92 94 101 91 108 91 Q114 91 114 96 Q111 99 99 100 Q95 100 92 98 Z':'M93 98 C95 94 103 91 109 92 Q113 93 111 97 Q109 99 100 101 Q96 102 93 98 Z';
 const browRight=o.brows===1?'M143 96 Q141 91 150 91 C157 91 164 95 164 98 Q163 102 155 100 Q148 99 143 96 Z':'M144 95 Q145 91 151 92 C157 92 165 95 164 99 Q162 102 156 100 Q147 99 144 95 Z';
 group('Brows',[K(browLeft,browInk),K(browRight,browInk)],head,[128,97],beat.brows??{});
 const eyes=o.eyes===1?[L('M101 113 Q106 106 113 113 M145 113 Q151 106 157 113',1.95)]:o.eyes===2?[K(round(107,111,3,3)),K(round(150,111,3,3))]:[K(round(107,112,3.85,4.8)),K(round(150,112,3.85,4.8))];
 group('Eyes',eyes,head,[128,112],beat.eyes??{});
 const n=['M127 82 C127 95 126 106 127 111 Q128 115 132 112 C140 109 141 118 134 122','M128 92 Q128 105 129 109 Q132 112 135 111 C140 111 140 117 135 120','M128 90 Q127 108 128 113 Q129 115 134 113 Q139 113 137 117 Q136 120 132 121'][o.nose]??'M127 88 Q127 105 127 111 Q129 115 133 113 Q139 111 139 116 Q139 119 134 121';
 const style=o.mouth===1||o.mouth===2?o.mouth:0;
 const bearded=[1,2].includes(o.beard)&&!veil, lipColour=bearded?contrast(beardInk):black;
 const y=bearded?138:133;
 const caption=[
  {rest:`M125 ${y-2} Q131 ${y+4} 138 ${y}`,fill:`M124 ${y-3} Q131 ${y-.5} 140 ${y-3} Q138 ${y+5} 132 ${y+5} Q127 ${y+5} 124 ${y-3} Z`,tooth:`M127 ${y-2} Q132 ${y-.7} 137 ${y-2} Q136 ${y+1.4} 132 ${y+1.4} Q129 ${y+1.4} 127 ${y-2} Z`,shock:[132,y+1,3.8,5.6]},
  {rest:`M120 ${y-4} Q130 ${y+.5} 143 ${y-4} Q141 ${y+6} 132 ${y+6} Q124 ${y+6} 120 ${y-4} Z`,fill:`M119 ${y-4} Q131 ${y-1} 145 ${y-5} C143 ${y+4} 138 ${y+7} 132 ${y+7} Q123 ${y+7} 119 ${y-4} Z`,tooth:`M122 ${y-3} Q132 ${y-1} 142 ${y-3} Q139 ${y+2} 132 ${y+2} Q126 ${y+2} 122 ${y-3} Z`,shock:[132,y+1,6.3,6.8]},
  {rest:`M126 ${y+1} Q131 ${y} 138 ${y+1}`,fill:`M126 ${y-1.5} Q132 ${y} 138 ${y-1} Q137 ${y+3} 131 ${y+3} Q128 ${y+3} 126 ${y-1.5} Z`,tooth:`M128 ${y-.8} L136 ${y-.5} Q134 ${y+1} 130 ${y+.6} Z`,shock:[132,y,2.5,3.2]}
 ] as const;
 const mouthShape=caption[style];
 group('Nose',[L(n,1.05)],head);
 const facialHair=[
  '',
  'M117 130 C119 126 125 124 130 126 Q132 127 134 126 C140 124 145 126 147 130 Q140 132 133 129 Q126 132 117 130 Z',
  'M111 125 Q115 129 119 126 Q126 122 131 125 Q132 126 134 125 Q139 122 145 126 Q149 129 153 125 C151 134 141 133 133 129 C125 133 114 134 111 125 Z',
  'M120 129 Q125 126 132 127 Q138 125 145 128 Q140 130 133 129 Q127 131 120 129 Z'
 ][o.moustache];
 if(facialHair&&!veil){
  const lift=o.mouth===1&&!bearded?1.4:0;
  const d=lift?facialHair.replace(/-?(?:\d*\.\d+|\d+)/g,(()=>{let i=0;return (n: string)=>String(+n-(i++%2?lift:0));})()):facialHair;
  const lineTone=bearded?mix(beardInk,contrast(beardInk),.32):beardInk;
  group('Moustache',[K(d,beardInk),...bearded?[L('M123 127 Q127 125 131 126 M134 126 Q138 125 142 127',.83,lineTone)]:[]],head);
 }

 let mouthArt;
 if(o.motion==='delight'||style===1&&o.motion!=='surprise'){
  const upper=o.motion==='delight'?mouthShape.fill:mouthShape.rest;
  mouthArt=[S(upper,'#231B1E',bearded?.65:.7,bearded?mix(beardInk,lipColour,.25):black),K(mouthShape.tooth,white)];
 }else if(o.motion==='surprise'){
  // Keep the open mouth legible against dark or custom-coloured full beards.
  const rim=bearded?mix(beardInk,lipColour,.84):black;
  mouthArt=[S(round(mouthShape.shock[0],mouthShape.shock[1],mouthShape.shock[2],mouthShape.shock[3]),'#231B1E',bearded?1.35:.64,rim)];
 }else mouthArt=[L(mouthShape.rest,style===2?1.68:1.82,lipColour)];
 group('Mouth',mouthArt,head,[132,y],beat.mouth??{});
 if(o.headwear===2){
  const trim=ink?white:'#FAEEDD', seam=ink?'#A7A7A7':mix(paint.headwear,black,.28);
  group('Santa hat',[
   S('M73 77 C79 62 85 39 103 29 C125 16 149 21 167 33 C184 45 191 56 197 66 L184 74 C175 60 169 58 163 59 C172 65 178 72 182 79 Z',ink?black:paint.headwear,2.55),
   L('M147 44 Q164 47 174 55 Q181 60 186 68',1.35,seam),
   S('M72 73 C89 69 109 69 130 70 Q160 71 182 75 C188 76 190 81 188 89 Q187 94 182 93 C148 88 108 87 75 91 Q67 92 67 85 Q66 77 72 73 Z',trim,2.55),
   L('M78 84 Q107 80 131 81',1.05,ink?'#A7A7A7':'#D1BBAA'),
   S(round(193,74,10.8,10.4),trim,2.15),
  ],head);
 }else if(o.headwear===3){
  const metal=ink?'#555555':paint.headwear, band=ink?'#242424':mix(metal,black,.35);
  const horn=ink?white:'#F6E6BE', detail=ink?'#BFBFBF':'#B49E75';
  group('Viking helmet',[
   S('M87 67 C65 67 53 55 51 38 Q49 28 52 28 C58 40 69 44 92 45 Z',horn,2.35),
   S('M170 67 C192 67 204 55 206 38 Q208 28 205 28 C199 40 189 44 165 45 Z',horn,2.35),
   L('M59 42 Q62 52 73 56 M198 42 Q195 52 184 56',1.2,detail),
   S('M73 80 C74 54 92 34 113 31 C126 28 143 29 155 35 C177 45 183 61 185 80 Z',metal,2.55),
   S('M120 31 Q128 28 136 31 Q135 50 137 79 L119 79 Q122 60 120 31 Z',band,1.65),
   S('M70 77 Q128 69 186 77 L188 88 Q129 82 69 89 Z',band,2.4),
   ...[81,101,128,155,175].map((x,i)=>K(round(x,81-Math.min(i,4-i)*1.45,1.65),ink?'#C8C8C8':'#D8B673')),
  ],head);
 }
 if(o.wear===7){
  const tint=ink?'#202020':'#202632', shine=ink?'#626262':'#59677A';
  group('Glasses',[
   L('M120 109 C125 105 132 105 137 109',3.1),
   S('M77 97 Q94 94 116 98 Q122 99 122 107 L119 123 Q116 134 103 135 L95 135 Q84 134 81 123 Z',tint,2.65),
   S('M135 107 Q135 100 141 98 Q161 94 180 97 L176 123 Q173 134 162 135 L153 135 Q141 134 138 123 Z',tint,2.65),
   L('M87 106 Q95 103 103 104 M146 106 Q154 103 164 104',1.3,shine),
  ],head);
 }else if(o.wear){
  const thin=[
   'M79 111 C79 101 86 92 96 91 C108 90 119 99 120 112 C121 126 113 134 102 135 C89 135 79 126 79 111 Z',
   'M137 113 C138 101 147 92 159 92 C172 93 179 102 179 114 C179 126 171 135 160 135 C147 135 136 125 137 113 Z'];
  const squared=[
   'M79 99 Q79 94 86 94 L112 94 Q121 94 121 102 L121 125 Q121 132 114 132 L86 132 Q79 132 79 124 Z',
   'M136 102 Q136 94 144 94 L172 94 Q179 94 179 101 L179 125 Q179 132 172 132 L144 132 Q136 132 136 125 Z'];
  const flicked=[
   'M79 98 C86 96 100 96 109 99 Q118 102 121 110 C123 120 116 132 107 135 C95 140 85 132 81 123 Q78 114 79 98 Z',
   'M179 98 C171 95 158 97 149 100 Q140 103 137 110 C135 121 142 132 151 135 C163 139 173 132 177 123 Q181 113 179 98 Z'];
  const slim=[
   'M79 114 C79 104 89 100 99 101 C111 101 120 106 120 114 C120 124 110 128 99 128 C87 128 79 123 79 114 Z',
   'M137 114 C137 105 147 101 158 101 C170 101 179 106 179 114 C179 123 170 128 158 128 C146 128 137 123 137 114 Z'];
  const hex=[
   'M79 110 L88 96 L111 96 L121 110 L114 129 L90 132 Z',
   'M136 110 L146 96 L169 96 L179 110 L168 132 L144 129 Z'];
  const browline=[
   'M79 99 Q96 93 118 99 C122 117 115 132 101 133 C86 133 78 122 79 99 Z',
   'M137 99 Q158 93 179 99 C179 122 170 133 156 133 C142 132 135 117 137 99 Z'];
  const rings=[thin, squared, flicked, slim, hex, browline][o.wear-1]??flicked;
  const bridge=o.wear===2?'M121 111 Q128 104 136 111':'M120 112 Q128 105 138 112';
  const split=o.wear===2||o.wear===3, weight=o.wear===3?3.55:o.wear===2?2.6:o.wear===5?2:1.5;
  group('Glasses',[
    L(bridge,weight),
    ...rings.map(d=>L(d,weight)),
    ...o.wear===6?[L('M79 99 Q96 93 118 99 M137 99 Q158 93 179 99',3.5)]:[],
    ...split?[L(bridge,.71,white),...rings.map(d=>L(d,.71,white))]:[]
  ],head);
 }
 // The long emo fringe sits in front of the lenses in SVG and Lottie alike.
 if(hr?.overFace&&!veil)group('Hair',[S(hr.f,hairColor,1.25),L(hr.strands,.91,strandInk)],head);
 if(o.hairAccessory && supportsHairAccessory(o.hair,o.headwear)){
  const trim=ink?'#FAFAFA':'#EBD3AB';
  const pin=(d:string)=>[L(d,3.5),L(d,1.55,trim)];
  const clip=ink?'#F8F8F8':'#CE7391';
  const accessory = [
   [],
   [...pin('M153 49 Q162 53 170 61'),...pin('M157 46 Q168 50 177 59')],
   [S('M164 54 C160 50 153 47 151 49 Q148 53 149 60 Q152 65 163 59 C169 67 176 71 180 68 Q183 64 181 58 Q178 54 168 55 Z',clip,1.44),
    L('M153 54 Q159 55 164 57 M169 58 Q174 61 178 63',.95),
    S('M162 54 Q165 53 169 55 L168 61 Q165 62 162 60 Z',trim,1.15)],
   [S('M154 51 C160 49 175 57 179 62 C181 65 177 69 174 67 L153 57 Q150 55 154 51 Z M157 54 L172 63 Q173 63 172 62 Q164 56 157 54 Z',trim,1.35)],
   [S('M162 51 C160 45 164 41 169 43 C173 44 174 48 172 52 C177 49 182 52 182 56 C182 61 178 63 174 62 C178 66 175 72 170 72 C166 72 163 68 164 64 C161 68 155 68 153 64 C150 60 154 56 159 56 C154 55 151 51 154 47 C157 44 161 46 162 51 Z',ink?'#FFFFFF':'#F3A8B5',1.5),
    S(round(166,57,3.8),ink?'#D4D4D4':'#F4C96D',1.05)],
   [S('M165 56 C160 56 150 51 151 45 C151 41 156 42 161 45 Q166 49 168 54 C172 49 182 47 185 51 C189 56 182 62 174 61 C181 65 179 71 174 72 C169 72 165 66 165 62 C161 66 153 66 152 61 Q152 56 165 56 Z',ink?'#FFFFFF':'#BAACF0',1.45),
    L('M164 57 Q159 53 156 48 M171 58 Q178 57 182 53',.9),
    L('M165 62 Q167 58 169 54 M169 54 Q167 49 169 46 M169 54 Q172 49 175 49',1.4)]
  ][o.hairAccessory];
  if(accessory?.length)group('Hair accessory',accessory,head);
 }
 return layers;
}
const framePaths={circle:round(128,128,128),rounded:'M20 0 L236 0 Q256 0 256 20 L256 236 Q256 256 236 256 L20 256 Q0 256 0 236 L0 20 Q0 0 20 0 Z'};
const F=ANIMATION_FRAMES, identity={p:[0,0],r:[0],s:[100,100]}, names={p:'translate',r:'rotate',s:'scale'};
const formatted=(kind: Channel,v: number[])=>v.map(x=>kind==='s'?x/100:x).join(' ');
function svg(opt: Partial<PortraitSpec>,animate=true,size=512,frame?: number,clipId='portrait-mask'){
 if(!/^[A-Za-z][A-Za-z0-9_-]{0,95}$/.test(clipId))throw new RangeError('Invalid SVG clip ID');
 const a=scene(opt);
 function layer(q: InkLayer): string{
  const [x,y]=q.anchor;
  const p=q.paths.map(v=>`<path d="${v.d}" fill="${v.fill}" stroke="${v.stroke}" stroke-width="${v.width}" stroke-linecap="round" stroke-linejoin="round" fill-rule="evenodd"/>`).join('');
  const children=a.filter(l=>l.parent===q.name).map(layer).join('');
  let result=`<g transform="translate(${-x} ${-y})">${p}${children}</g>`;
  for(const k of ['s','r','p'] as const){
   const keys=q.motion[k];
   const first=keys?.[0];
   if(!keys||!first)continue;
   const values=frame!==undefined&&Number.isFinite(frame)?sampleTrack(keys,frame):first.slice(1);
   const motion=animate&&!Number.isFinite(frame)?`<animateTransform attributeName="transform" type="${names[k]}" dur="${ANIMATION_SECONDS}s" repeatCount="indefinite" values="${keys.map(([, ...v])=>formatted(k,v)).join(';')}" keyTimes="${keys.map(([n])=>n/F).join(';')}" calcMode="spline" keySplines="${keys.slice(1).map(()=>svgSpline).join(';')}"/>`:'';
   result=`<g transform="${names[k]}(${formatted(k,values)})">${motion}${result}</g>`;
  }
  return `<g transform="translate(${x} ${y})">${result}</g>`;
 }
 const inner=a.filter(l=>!l.parent).map(layer).join('');
 const d=opt.frame && opt.frame!=='square'?framePaths[opt.frame]:undefined;
 const art=d?`<defs><clipPath id="${clipId}"><path d="${d}"/></clipPath></defs><g clip-path="url(#${clipId})">${inner}</g>`:inner;
 return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 256 256" overflow="hidden" role="img" aria-label="Front-facing portrait">${art}</svg>`;
}
const prop=<T>(k: T)=>({a:0,k});
function lottie(opt: Partial<PortraitSpec>,name='Orbit Pals — Front Ink'){
 const nodes=scene(opt), ids=Object.fromEntries(nodes.map((q,i)=>[q.name,i+1]));
 const rgb=(c: string)=>[1,3,5].map(i=>parseInt(c.slice(i,i+2),16)/255).concat(1);
 const kf=(q: InkLayer,k: Channel)=>{
  const apply=(v: number[])=>k==='p'?[q.anchor[0]+(v[0]??0),q.anchor[1]+(v[1]??0),0]:k==='s'?[...v,100]:v;
  const keys=q.motion[k];
  if(!keys)return prop(k==='r'?0:apply(identity[k]));
  return {a:1,k:keys.map(([t,...v],i)=>({t,s:apply(v),...i<keys.length-1?{o:{x:[easing.x1],y:[easing.y1]},i:{x:[easing.x2],y:[easing.y2]}}:{}}))};
 };
 const layers=nodes.map(q=>({
  ddd:0,ind:ids[q.name],ty:q.paths.length?4:3,nm:q.name,sr:1,ks:{a:prop([...q.anchor,0]),p:kf(q,'p'),r:kf(q,'r'),s:kf(q,'s'),o:prop(100)},ao:0,ip:0,op:F,st:0,bm:0,...q.parent?{parent:ids[q.parent]}:{},
  ...q.paths.length?{shapes:q.paths.slice().reverse().map(p=>({ty:'gr',it:[
  ...(p.d.match(/M[^M]+/g)??[]).map(d=>({ty:'sh',ks:prop(bez(d))})),
  ...p.fill!=='none'?[{ty:'fl',c:prop(rgb(p.fill)),o:prop(100),r:2}]:[],
  ...p.stroke!=='none'?[{ty:'st',c:prop(rgb(p.stroke)),o:prop(100),w:prop(p.width),lc:2,lj:2}]:[],
  {ty:'tr',p:prop([0,0]),a:prop([0,0]),s:prop([100,100]),r:prop(0),o:prop(100),sk:prop(0),sa:prop(0)}]}))}:{}
 })).reverse();
 const clip=opt.frame && opt.frame!=='square'?framePaths[opt.frame]:undefined;
 const base={v:'5.13.0',fr:ANIMATION_FPS,ip:0,op:F,w:256,h:256,nm:name,ddd:0,assets:[],layers,markers:[]};
 if(!clip)return base;
 return {...base,assets:[{id:'art',layers}],layers:[{ddd:0,ind:1,ty:0,nm:'Frame',refId:'art',sr:1,ks:{a:prop([0,0,0]),p:prop([0,0,0]),r:prop(0),s:prop([100,100,100]),o:prop(100)},ao:0,w:256,h:256,ip:0,op:F,st:0,bm:0,hasMask:true,masksProperties:[{inv:false,mode:'a',pt:prop(bez(clip)),o:prop(100),x:prop(0),nm:'Portrait frame'}]}]};
}


export {defaults,presets,scene,svg,lottie};

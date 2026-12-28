"""Build responsive mobile crops from existing supplied assets. No generated imagery."""
from pathlib import Path
from PIL import Image,ImageOps
import json
root=Path(__file__).resolve().parent.parent
out=root/'public/images/gpt_mobile_campaigns';out.mkdir(exist_ok=True)
for old in out.glob('gpt_*_preview_*.webp'): old.unlink()
manifest=json.loads((root/'gpt_campaign_pack_2026/gpt_ASSET_MANIFEST.json').read_text())
extra={'thailand-malaysia-singapore':'/images/gpt_campaign_singapore_hero.webp','thailand-cambodia-vietnam':'/images/gpt_package_02_vietnam_cover.webp','cancun-cabo':'/images/gpt_package_03_cabo_cover.webp','china':'/images/gpt_spotlight_china_campaign_1536.webp'}
# Focal points preserve faces and principal subjects rather than applying one crop to all.
focal={'morocco':(.5,.45),'egypt':(.5,.45),'zanzibar':(.64,.45),'china':(.66,.46),'cancun-cabo':(.58,.5),'thailand-cambodia-vietnam':(.6,.5)}
records={};audit=[]
def variants(slug,kind,image,ratio=None,focus=(.5,.5),quality=82,widths=(390,640,780)):
 if ratio:
  w=min(image.width,int(image.height*ratio));h=min(image.height,int(image.width/ratio))
  image=ImageOps.fit(image,(w,h),centering=focus)
 widths=sorted(set(min(w,image.width) for w in widths));sources=[]
 for w in widths:
  im=image.resize((w,round(image.height*w/image.width)),Image.Resampling.LANCZOS)
  p=out/f'gpt_{slug}_{kind}_{w}.webp';im.save(p,'WEBP',quality=quality,method=6)
  sources.append(f'/images/gpt_mobile_campaigns/{p.name} {w}w')
  audit.append({'slug':slug,'use':kind,'width':w,'height':im.height,'bytes':p.stat().st_size,'sourceBytes':original_bytes})
 return ', '.join(sources)
for item in manifest+[{'slug':'china'}]:
 slug=item['slug'];src=item.get('cover',extra.get(slug));p=root/'public'/src.lstrip('/');original_bytes=p.stat().st_size
 image=Image.open(p).convert('RGB');focus=focal.get(slug,(.5,.5))
 hero=variants(slug,'hero',image,1,focus)
 spotlight_source=root/'public/images/gpt_spotlight_singapore_1536.webp' if slug=='thailand-malaysia-singapore' else p
 image=Image.open(spotlight_source).convert('RGB');original_bytes=spotlight_source.stat().st_size
 spotlight=variants(slug,'spotlight',image,4/5,focus)
 record={'hero':hero,'spotlight':spotlight,'preview':variants(slug,'preview',image,1/10,focus,widths=(96,160))}
 records[slug]=record
(root/'data/gpt_mobileCampaignImages.ts').write_text('// Derived from existing supplied imagery by gpt_prepare_mobile.py.\nexport const mobileCampaignImages: Record<string, { hero: string; spotlight: string; preview: string }> = '+json.dumps(records,indent=2)+';\n')
(root/'gpt_campaign_pack_2026/gpt_MOBILE_ASSET_REPORT.json').write_text(json.dumps(audit,indent=2)+'\n')
print(f'Prepared {len(audit)} mobile WebP assets for {len(records)} campaigns; max file {max(x["bytes"] for x in audit):,} bytes.')

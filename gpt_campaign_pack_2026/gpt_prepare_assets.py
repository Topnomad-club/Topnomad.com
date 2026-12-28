from pathlib import Path
from PIL import Image
import json
root=Path(__file__).resolve().parent.parent
names=['morocco','egypt','zanzibar','valentines-dubai-qatar','valentines-singapore','canton-fair-2027','thailand-malaysia-singapore','thailand-cambodia-vietnam','cancun-cabo','wyd-seoul-2027','seoul-thailand-retreat','seoul-qatar-retreat','seoul-thailand-qatar-retreat']
crops={0:(0,100,1024,550),1:(0,140,1024,560),2:(0,130,1024,560),3:(150,320,920,960),4:(130,330,880,970),5:(120,325,930,815),9:(0,295,1080,1000),10:(0,320,1080,1000),11:(80,300,1080,1000),12:(0,320,1080,1000)}
manifest=[]
out=root/'public/images/gpt_campaign_flyers'
out.mkdir(parents=True,exist_ok=True)
for index,name in enumerate(names):
 source=root/'gpt_campaign_pack_2026/gpt_extracted'/f'gpt_flyer-{index:03}.png'
 image=Image.open(source).convert('RGB')
 flyer=out/f'gpt_{name}_flyer.webp'
 image.save(flyer,'WEBP',lossless=True,method=6)
 record={'slug':name,'pdf_page':index+2,'flyer':'/images/gpt_campaign_flyers/'+flyer.name,'width':image.width,'height':image.height,'source':'Embedded supplied flyer, preserved without content or QR changes'}
 if index in crops:
  crop=image.crop(crops[index])
  cover=out/f'gpt_{name}_cover.webp'
  crop.save(cover,'WEBP',quality=88,method=6)
  record.update(cover='/images/gpt_campaign_flyers/'+cover.name,coverCrop=list(crops[index]),coverWidth=crop.width,coverHeight=crop.height)
 manifest.append(record)
(root/'gpt_campaign_pack_2026/gpt_ASSET_MANIFEST.json').write_text(json.dumps(manifest,indent=2))
print('Prepared',len(manifest),'supplied flyers and',len(crops),'cover crops. No generated imagery.')

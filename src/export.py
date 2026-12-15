from raw import *
from pathlib import Path
import os
root=Path(os.environ.get('MAPS','/mnt/newvolume/Map/Downloads-Map'))
Image.MAX_IMAGE_PIXELS=200000000
for t,f in [('g','Grimmel peninsula.png'),('c','centralerisdarmap updated.png'),('w','Continents only Map.png')]:
 im=Image.open(root/f)
 print(im.size,flush=True)
 im=im.convert("RGB").resize((im.width//2,im.height//2),Image.Resampling.LANCZOS)
 im.save(t+'base.png',compress_level=1)
 if t=='w': im.thumbnail((1200,600));im.save('world.jpg',quality=90)

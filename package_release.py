from pathlib import Path
import hashlib,zipfile
root=Path(__file__).resolve().parent
include={'.gitignore','AGENTS.md','DECISIONS.md','README.md','validation.txt','Geor-Atlas-Handbook.md','Geor-Atlas-14.0.html','package.json','requirements.txt','rebuild-native.sh','rebuild.sh','sources.sha256','package_release.py'}
files=sorted([p for p in root.rglob('*') if p.is_file() and p.name not in {'studio.json','Geor-patch.json'} and p.suffix!='.geor' and ((p.parent==root and p.name in include) or p.relative_to(root).parts[0]in {'app','tests','build','references','src'}) and '__pycache__' not in p.parts and p.suffix not in {'.pyc','.pkl','.bin','.npy'}])
hashes=root/'SHA256SUMS'
hashes.write_text(''.join(hashlib.sha256(p.read_bytes()).hexdigest()+'  '+p.relative_to(root).as_posix()+'\n' for p in files))
target=root.parent/'Geor-Atlas-14.0-Source.zip'
with zipfile.ZipFile(target,'w',zipfile.ZIP_DEFLATED,compresslevel=6)as z:
 for p in [*files,hashes]:z.write(p,'Geor-Living/'+p.relative_to(root).as_posix())
with zipfile.ZipFile(target)as z:
 assert not z.testzip()
 print(len(z.namelist()),'files verified',target.stat().st_size,'bytes')

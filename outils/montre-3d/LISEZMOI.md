Images 3D des montres (Blender en Python, sans interface).

```bash
pip install bpy opencv-python numpy pillow
mkdir -p out
python3 shots.py 0.3 24 gf        # aperçu rapide d'une image (codes en bas de shots.py)
python3 shots.py 1 40 gf          # version définitive
python3 export.py out             # passage en noir et blanc, export dans public/images
```

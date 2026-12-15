from raw import *
for t in 'wgc':
 a=mask(t)[:,:,3]
 m=a>round(255*data(t)['water_level']-.5)
 Image.fromarray(m).convert('L').save(t+'land.png')
 if t=='w':
  Image.fromarray(m[1030:1840,4040:5030]).save('coast.png')

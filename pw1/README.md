# SGI 2025/2026 - PW1

## Group T06G06
| Name             | Number    | E-Mail             |
| ---------------- | --------- | ------------------ |
| Bernardo Costa        | 202207579 | up202207579@up.pt               |
| Diogo Venade         | 202207805 | up202207805@up.pt                |
| Vasco Costa         | 202109923 | up202109923@up.pt                |

----
## Project information

- **PW1-A**: No difference was observed when changing the order of the transformations. We are merely setting the values for the position, scale and rotation properties of the object, which three.js will use to update the transformation matrix in a fixed order.

![PW1-A](screenshots/2_1.png)

- **PW1-B**: There were no changes when duplicating the line setting the rotation property, because assigning the same value to a property or variable multiple times is redundant. However, calling the rotateX() function twice led to the box being rotated 30 degrees twice as well, resulting in a total rotation of 60 degrees, as this time we are applying a method rather than reassigning a variable. This is akin to what happens in WebGL/WebCGF if we call this.rotate() twice, after pushing the transformation matrix.

![PW1-B](screenshots/2_2.png)

- (items describing main strong points)
- Scene
  - (Brief description of the created scene)
  - (relative link to the scene)

- **PW1-C**

1. The shininess affects only the specular component of the material, given that according to the Phong illumination model, the specular reflection is the only which depends on the polishness of the material (the 'n' coefficient): the more polished the material, the shinier it is.

2. Changing the point light to red resulted in a brighter and more intense lighting as opposed to performing the same change to the ambient light, which was subtler. Aditionally, the former led to the appearance of red highlights, while the latter did not produce any effect on them.

3. When the point light's position was changed, the planes and objects became darker when viewed from above, since the light was now under the scene. The ambient component remains unchanged since it's independent of light position. The light vector now points upward instead of downward, meaning that surfaces with normals pointing upward, like the floor, will have a negative dot product with the light vector, resulting in darker diffuse lighting. Conversely, surfaces with normals pointing downward will now be more brightly lit (for example, the table when viewed from below). With regards to the specular component, the reflection vector changes because it depends on the light direction. Specular highlights will appear on the opposite side of objects relative to the viewer, while the highlight intensity and position will shift according to the new reflection angles.

The DirectionalLight and SpotLight produce different effects. The former illuminates the entire scene, akin to sunlight; with the latter, however, the light is emitted along a cone which increases in size the further it gets from the set position and until it reaches the target position, while the rest of the scene is not illuminated.

- **PW1-D**

Changing the spot angle to 35 degrees led to a larger area being illuminated by the spot light and its helper's cone becoming wider. As the values of the penumbra became larger, the edges of the light got softer, less defined and more diffuse. Disabling the light's visibility naturally led to an overall slight reduction in the illumination of the scene. Changing both Y coordinates led to drastic changes in the orientation of the helper's cone, considering that not only are we changing the position of the light itself, we are also changing the target's position, and the cone has to take both into account.

----
## Issues/Problems

- (items describing unimplemented features, bugs, problems, etc.)

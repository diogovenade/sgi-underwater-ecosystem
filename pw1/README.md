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

![PW1-A](screenshots/2_2.png)

- (items describing main strong points)
- Scene
  - (Brief description of the created scene)
  - (relative link to the scene)
----
## Issues/Problems

- (items describing unimplemented features, bugs, problems, etc.)

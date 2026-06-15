export class ReflectionScorer {
score(
input: string,
output: string
) {
const lengthScore =
Math.min(
output.length / 500,
1
);

return Number(
  lengthScore.toFixed(2)
);

}
}

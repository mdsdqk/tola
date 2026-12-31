import { Image } from "expo-image";

import type { Form } from "./form";
import { PIECES } from "./pictures";

export type PiecePictureProps = {
  form: Form;
  /** The owner's place among the members, which picks the colour. */
  owner: number;
  size: number;
};

export function PiecePicture({ form, owner, size }: PiecePictureProps) {
  const colours = PIECES[form];
  const picture = colours[owner % colours.length];
  return (
    <Image
      source={size > 100 ? picture?.big : picture?.small}
      style={{ width: size, height: size }}
      contentFit="contain"
      accessible={false}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
    />
  );
}

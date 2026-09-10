import Image from "next/image";

import LogoDark from "@/assets/logo-dark.png";
import LogoLight from "@/assets/logo-light.png";

type ThemeLogoProps = {
  alt?: string;
  className?: string;
};

export default function ThemeLogo({ alt = "Logo", className }: ThemeLogoProps) {
  return (
    <>
      <Image
        src={LogoDark}
        alt={alt}
        width={60}
        height={72}
        className={`h-8 w-auto object-contain dark:hidden ${className ?? ""}`}
      />
      <Image
        src={LogoLight}
        alt={alt}
        width={60}
        height={72}
        className={`hidden h-8 w-auto object-contain dark:block ${className ?? ""}`}
      />
    </>
  );
}

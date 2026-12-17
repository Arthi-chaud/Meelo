{
  pkgs ? import <nixpkgs> { },
}:
pkgs.mkShell {
  packages = with pkgs; [
    nodejs_26
    yarn-berry
    biome
    prisma-language-server
    typescript-language-server
    sleek
  ];
}

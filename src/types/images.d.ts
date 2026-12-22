declare module "*.png" {
  const content: import("next/dist/shared/lib/get-img-props").StaticImageData;
  export default content;
}

export function activeSection(pathname) {
  // The Space embeds /index.html, while Next prerenders the same page at /.
  const section = pathname.replace(/\/index\.html$/, "/").split("/")[1];
  return section ? "/" + section + "/" : "/";
}

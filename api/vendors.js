export default async function handler(req, res) {
  const SHOP = process.env.SHOPIFY_STORE;
  const TOKEN = process.env.SHOPIFY_ADMIN_TOKEN;
  const VERSION = "2024-01";

  if (!SHOP || !TOKEN) {
    return res.status(500).json({ error: "Missing Shopify credentials" });
  }

  let url = `https://${SHOP}/admin/api/${VERSION}/products.json?limit=250`;
  let vendors = new Set();

  try {
    while (url) {
      const response = await fetch(url, {
        headers: {
          "X-Shopify-Access-Token": TOKEN
        }
      });

      if (!response.ok) {
        throw new Error("Shopify API error");
      }

      const data = await response.json();

      data.products.forEach(p => {
        if (p.vendor) vendors.add(p.vendor);
      });

      const link = response.headers.get("link");
      const match = link && link.match(/<([^>]+)>; rel="next"/);
      url = match ? match[1] : null;
    }

    res.status(200).json({
      count: vendors.size,
      vendors: [...vendors]
    });

  } catch (err) {
    res.status(500).json({ error: err.message });
  }
}

// 해외 배송비 계산 (서버/Cloudflare Worker에서 사용). 금액은 항상 서버가 계산합니다.
import rates from "./shipping-rates.json" with { type: "json" };

export function supportedCountries() {
  return Object.keys(rates.countries);
}

function need(value, name) {
  if (value === null || value === undefined) {
    throw new Error(`shipping-rates.json의 ${name} 값을 먼저 입력하세요.`);
  }
  return value;
}

// items: [{ id: "diary", qty: 2 }, ...], country: "US"
export function calcShipping(items, country, config = rates) {
  const c = config.countries[country];
  if (!c) throw new Error(`배송 불가 국가입니다: ${country}`);
  if (!Array.isArray(items) || items.length === 0) throw new Error("주문 상품이 없습니다.");

  let weight = need(config.packagingG, "packagingG");
  for (const { id, qty } of items) {
    if (!Number.isInteger(qty) || qty < 1) throw new Error(`수량이 올바르지 않습니다: ${id}`);
    const w = need(config.productWeightsG[id], `productWeightsG.${id}`);
    weight += w * qty;
  }
  if (weight > config.maxWeightG) {
    throw new Error(`총 무게 ${weight}g이 한도(${config.maxWeightG}g)를 넘습니다. 나누어 주문해 주세요.`);
  }

  const bracket = c.brackets.find((b) => weight <= b.maxG);
  const rate = need(config.krwPerUsd, "krwPerUsd");
  const usd = Math.ceil((bracket.krw * (1 + config.bufferRate)) / rate * 100) / 100;
  return { country, weightG: weight, shippingKrw: bracket.krw, shippingUsd: usd };
}

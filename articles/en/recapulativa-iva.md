# Declaração Recapitulativa do IVA

This statement reports transactions within the EU.

Original source: [Artigo 30.º](https://info.portaldasfinancas.gov.pt/pt/informacao_fiscal/codigos_tributarios/RITI_2021/Paginas/riti030.aspx?utm_source=chatgpt.com)

### When you need to file
- You’re a TI/ENI under the standard VAT regime.
- You’re not covered by the Article 53 exemption (Isenção Artº 53).
- You provided B2B services or supplied goods within the EU during the period. You can skip empty statements.
  - In practice, you need this if you provide services and use `Artigo 6.º n.º 6` as the VAT regime on your invoices.

### Filing deadlines
- Quarterly — the usual case
- Monthly
  - If the value of goods or services supplied exceeds €50,000 in the current quarter or any of the previous 4 quarters
  - Also monthly if you were previously covered by Article 53 (Isenção Artº 53). I couldn’t find confirmation of this, but the system won’t let you file quarterly if you were previously under Article 53.
- File by the 20th of the following month (for quarterly filing, by 20 April for the first quarter, and so on).

### Links
- https://iva.portaldasfinancas.gov.pt/driva/portal/ — main section
- https://iva.portaldasfinancas.gov.pt/driva/portal/consultar-declaracao/ — view past statements

### How to file
These instructions apply if you provide services to companies in the EU outside Portugal. You and your clients are registered in VIES (registration seems to be automatic for Portuguese sole traders, but it’s best to check).

- Go to https://iva.portaldasfinancas.gov.pt/driva/portal/ and click “Entregar”.
- You’ll see `Quadro 01`. Check your NIF.
- Select `Quadro 02` on the left.
  - `Tipo de declaração`: `Primeira` (first statement)
  - `Houve alteração de periodicidade de envio de trimestral para mensal?`: `Sim` if you file monthly. See “Filing deadlines” above for when to file monthly or quarterly.
- Select `Quadro 03`.
  - `Ano` — year, `Mensal` / `Trimestral` — the month or quarter you’re filing for
- Select `Quadro 04/05`.
  - In section 4, click `Adicionar Linha` to add a row, then enter the service details in the table.
  - `Prefixo do País de Destino (2)` — country code
  - `NIF do Adquirente (3)` — client’s NIF without the country code
  - `Valor` — total amount received from this client. Check your invoices.
  - `Tipo de Operação` — select `5 - Prestações de Serviços` to indicate that you provided services.
- You don’t need `Quadro 06` or `Quadro 07` if you provide services and don’t have an accountant.
- That’s it. Click the green `Entregar` button at the top right.

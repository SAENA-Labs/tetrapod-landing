# Product architecture

A purchasing team ordered 24 units. The receiving record accounts for 22. Each interactive view follows a different decision behind a review like this one. The records are fictional. The examples have no connection to a customer database.

## Which record belongs to this order?

An ERP adapter has to preserve identifiers that are easy to lose on a screen. A number printed on an order can repeat at a different site. A purchase request, a supplier order and a goods receipt each have their own identity. To calculate a balance for a line, match the relevant organization, item, line and unit, then account for reversals or returns. When the remaining two units have no receipt, the reviewer still needs evidence of what happened to them.

The product diagrams show candidate field mappings. Installation depends on the edition, accessible records and approved permissions. For a custom ERP, start with a read interface or a controlled extract. A match between an order and a receipt does not establish that an invoice can be paid.

| Product reference | Context for the example |
| --- | --- |
| [DOUZONE Amaranth 10](https://m.amaranth10.com/service/S009) | Purchasing in the context of sales and production planning |
| [Younglimwon K-System Ace](https://www.ksystem.co.kr/k-system-ace/) | Purchasing exceptions in an integrated ERP |
| [SAP S/4HANA](https://help.sap.com/docs/SAP_S4HANA_ON-PREMISE/91b21005dded4984bcccf4a69ae1300c/a363bd534f22b44ce10000000a174cb4.html) and [SAP Business One](https://help.sap.com/docs/SAP_BUSINESS_ONE_WEB_CLIENT/2554bf7e9aa347729b0547a737e123ac/4944444cc5d3445a89b9f763060d34d7.html?locale=en) | How receipts reference purchase orders |
| [Oracle Fusion Cloud](https://docs.oracle.com/en/cloud/saas/procurement/25c/oapro/match-approval-level-options.html) and [Oracle E-Business Suite](https://docs.oracle.com/cd/E26401_01/doc.122/e48931/T446883T443954.htm) | How an invoice and tolerances enter a three-way match |

The industry examples change the evidence needed to make a decision. An assembly planner may need a production reservation. A food quality reviewer needs the lot and its release status. Industry add-ons describe proposed workflows and carry no regulatory or installation claims.

## Where does the answer come from?

In AX Software, a shared LoRA adapter helps interpret vocabulary across teams. Role adapters shape the questions and drafts for each task. The source system determines what the employee can see or approve.

The multi-agent design separates training from retrieval. A training example can teach when to ask for evidence. A live question needs authorized, current sources. The retrieval example establishes the scope first, follows related transaction rows, and looks for supporting documents within that scope. Conflicts return to a human. An answer with the correct quantity but an unauthorized source would still be unacceptable.

## What fits on a local server?

The local inference example applies to an existing suitable server or the proposed sLLM Mini Box. TETRAPOD’s scheduling design separates deterministic lookups, short interpretations and deeper comparisons. It accounts for work in flight before admitting new requests. A change in model or queue cannot expand anyone’s permissions.

[Moonshot’s model card](https://huggingface.co/moonshotai/Kimi-K3.1-Pro) describes expert selection. The model selects experts during inference. The runtime decides where their weights reside. A cache miss can require transfer from host RAM or local NVMe storage. Storage space alone cannot predict latency.

The [published files](https://huggingface.co/moonshotai/Kimi-K3.1-Pro/tree/main) total about 1.56 TB. Four [96 GB RTX PRO 6000 Blackwell Server Edition cards](https://www.nvidia.com/en-us/data-center/rtx-pro-6000-blackwell-server-edition/) provide 384 GB in separate devices before runtime allocations. The four-card example requires additional memory and storage planning. The cards must also accommodate execution buffers and context state.

An organization with 200–250 employees can generate very different workloads depending on how many people are active and how many requests need long analysis. Treat the interactive estimates as demand. Establish compatibility and capacity on the actual machines with the intended model files, software versions, context lengths and mixture of work. Distinguish cold starts from repeated requests, and record queue time, time to first response, completion time and failures.

## Where does GPU AC fit?

The GPU AC research view follows a separate path. In the [fixed-coefficient example](accelerator.md), the wiring fixes a value while the input changes. The chip, evaluation board, programmable logic and firmware each answer different design questions. The diagrams communicate functions and omit manufacturing details.

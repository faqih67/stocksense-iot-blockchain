(() => {
    const nav = document.createElement("button");

    nav.className = "nav";
    nav.dataset.page = "blockchain";
    nav.textContent = "⬡ Blockchain Records";

    document.querySelector("nav").appendChild(nav);

    pages.blockchain = [
        "Blockchain",
        "Blockchain Records",
        "Riwayat transaksi dan verifikasi data IoT."
    ];

    const section = document.createElement("section");
    section.id = "blockchain";
    section.className = "page hidden";

    section.innerHTML = `
        <article class="panel">
            <div class="panel-head">
                <div>
                    <h3>Blockchain Monitoring</h3>
                    <p id="bc-status">Menghubungkan backend...</p>
                </div>
                <button class="secondary" id="bc-refresh">
                    Refresh
                </button>
            </div>

            <div class="table-wrap" id="bc-table"></div>
            <p id="bc-copy-status" role="status"></p>
        </article>

        <article class="panel">
            <div class="panel-head">
                <div>
                    <h3>Data Integrity Verification</h3>
                    <p>Uji perubahan data stok.</p>
                </div>
            </div>

            <label>Pilih record
                <select id="bc-record"></select>
            </label>

            <label>Jumlah stok untuk diuji
                <input id="bc-stock" type="number"
                    min="0" step="0.01">
            </label>

            <button class="primary" id="bc-verify">
                Verify Data
            </button>

            <p id="bc-result"></p>
        </article>
    `;

    document.querySelector("main").insertBefore(
        section,
        document.querySelector("footer")
    );

    let records = [];
    let loading = false;

    const select = document.getElementById("bc-record");
    const stock = document.getElementById("bc-stock");

    function updateInventory() {
        const latest = new Map();

        for (const record of records) {
            if (record.verified === true) {
                latest.set(record.data.kode, record);
            }
        }

        state.blockchainApplied ??= {};

        let changed = false;

        for (const [code, record] of latest) {
            const item = state.items.find(
                i => i.code === code
            );

            if (
                !item ||
                item.unit !== record.data.satuan ||
                state.blockchainApplied[code] ===
                    record.transactionHash
            ) continue;

            const before = item.qty;
            const after = record.data.stok;

            if (before !== after) {
                log(item, "IoT MQTT", before, after);
                item.qty = after;
            }

            state.blockchainApplied[code] =
                record.transactionHash;

            changed = true;
        }

        if (changed) {
            save();
            render();
        }
    }

    async function refreshBlockchain() {
        if (loading) return;
        loading = true;

        try {
            const response = await fetch("/api/records");

            if (!response.ok) {
                throw new Error("API tidak tersedia");
            }

            records = await response.json();

            document.getElementById("bc-status").textContent =
                "Backend terhubung | " +
                records.length + " records";

            document.getElementById("bc-table").innerHTML = `
                <table>
                    <thead>
                        <tr>
                            <th>ID</th>
                            <th>Bahan</th>
                            <th>Stok</th>
                            <th>SHA256 Hash</th>
                            <th>Transaction Hash</th>
                            <th>Status</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${records.map(r => `
                            <tr>
                                <td>${esc(r.id)}</td>
                                <td>${esc(r.data.bahan)}</td>
                                <td>${esc(r.data.stok)} ${esc(r.data.satuan)}</td>
                                <td title="${esc(r.dataHash)}">
    ${esc(r.dataHash.slice(0, 14))}...
    <button type="button"
        class="secondary bc-copy-hash"
        aria-label="Copy SHA256 Hash">
        Copy
    </button>
</td>

<td title="${esc(r.transactionHash)}">
    ${esc(r.transactionHash.slice(0, 14))}...
    <button type="button"
        class="secondary bc-copy-hash"
        aria-label="Copy Transaction Hash">
        Copy
    </button>
</td>
                                <td>
                                    ${r.verified
                                        ? pill("Verified", "good")
                                        : pill("Invalid", "bad")}
                                </td>
                            </tr>
                        `).join("")}
                    </tbody>
                </table>
            `;

            const previous = select.value;

            select.innerHTML = records.map(r => `
                <option value="${esc(r.id)}">
                    ${esc(r.id)} - ${esc(r.data.bahan)}
                </option>
            `).join("");

            if (records.some(r => r.id === previous)) {
                select.value = previous;
            } else {
                select.dispatchEvent(new Event("change"));
            }

            updateInventory();

        } catch {
            document.getElementById("bc-status").textContent =
                "Backend tidak terhubung. Data belum diperbarui.";
        } finally {
            loading = false;
        }
    }

    select.onchange = () => {
        const record = records.find(
            r => r.id === select.value
        );

        stock.value = record?.data.stok ?? "";
    };

    document.getElementById("bc-verify").onclick =
        async () => {
            const result = document.getElementById("bc-result");

            try {
                if (!select.value || stock.value === "") {
                    throw new Error("Pilih record dan isi stok.");
                }

                const response = await fetch(
                    "/api/verify/" + encodeURIComponent(select.value),
                    {
                        method: "POST",
                        headers: {
                            "Content-Type": "application/json"
                        },
                        body: JSON.stringify({
                            stok: Number(stock.value)
                        })
                    }
                );

                if (!response.ok) {
                    throw new Error("Verifikasi gagal dijalankan.");
                }

                const data = await response.json();

                result.textContent = data.verified
                    ? "Data Verified"
                    : "Data Integrity Failed";

                result.style.color = data.verified
                    ? "green"
                    : "red";

            } catch (error) {
                result.textContent = error.message;
            }
        };

    document.getElementById("bc-refresh").onclick =
        refreshBlockchain;
        document.getElementById("bc-table")
    .addEventListener("click", async (event) => {

        const button = event.target.closest(".bc-copy-hash");
        if (!button) return;

        const hash = button.closest("td").title;
        const status = document.getElementById("bc-copy-status");

        try {
            await navigator.clipboard.writeText(hash);
            status.textContent = "Hash berhasil disalin!";
            status.style.color = "green";
        } catch {
            status.textContent = "Gagal menyalin hash.";
            status.style.color = "red";
        }
    });

    refreshBlockchain();

    setInterval(refreshBlockchain, 3000);
})();
(function () {
    const pending = new Map();
    const active = new Set();
    const storageKey = 'bestsell-public-write-keys-v1';
    try {
        const saved = JSON.parse(sessionStorage.getItem(storageKey) || '{}');
        for (const [key, value] of Object.entries(saved)) {
            if (typeof value?.fingerprint === 'string' && typeof value?.key === 'string') pending.set(key, value);
        }
    } catch {}

    function saveKeys() {
        const persistable = [...pending].filter(([, entry]) => !entry.fingerprint.startsWith('memory:'));
        try { sessionStorage.setItem(storageKey, JSON.stringify(Object.fromEntries(persistable))); } catch {}
    }

    function newKey() {
        if (crypto.randomUUID) return crypto.randomUUID();
        const bytes = crypto.getRandomValues(new Uint8Array(16));
        return Array.from(bytes, byte => byte.toString(16).padStart(2, '0')).join('');
    }

    window.BestSellPublicWrite = {
        async post(endpoint, payload, scope) {
            if (active.has(scope)) throw new Error('Yêu cầu đang được gửi. Vui lòng chờ.');
            active.add(scope);
            try {
                const body = JSON.stringify(payload);
                let fingerprint = 'memory:' + endpoint + '\n' + body;
                if (crypto.subtle) {
                    const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(endpoint + '\n' + body));
                    fingerprint = Array.from(new Uint8Array(digest), byte => byte.toString(16).padStart(2, '0')).join('');
                }
                let entry = pending.get(scope);
                if (entry?.fingerprint !== fingerprint) {
                    entry = {fingerprint, key: newKey()};
                    pending.set(scope, entry);
                    saveKeys();
                }
                const response = await fetch(endpoint, {
                    method: 'POST',
                    headers: {'Content-Type': 'application/json', 'Idempotency-Key': entry.key},
                    body
                });
                // Consume the transport body before clearing the key, so a truncated
                // response can still be retried with the original key.
                const text = await response.text();
                let terminalConflict = false;
                if (response.status === 409) {
                    try {
                        terminalConflict = ['IDEMPOTENCY_KEY_CONFLICT', 'IDEMPOTENCY_RESOURCE_MISSING'].includes(JSON.parse(text).code);
                    } catch {}
                }
                if (response.status === 201 || terminalConflict) {
                    if (response.status === 201) JSON.parse(text);
                    pending.delete(scope);
                    saveKeys();
                }
                return new Response(text, {status: response.status, headers: response.headers});
            } finally {
                active.delete(scope);
            }
        }
    };
})();

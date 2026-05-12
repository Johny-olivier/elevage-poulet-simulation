function parserDateSql(value) {
    if (typeof value !== 'string') return null;
    const trimmed = value.trim();
    if (!/^\d{4}-\d{2}-\d{2}$/.test(trimmed)) return null;
    const d = new Date(`${trimmed}T00:00:00Z`);
    if (Number.isNaN(d.getTime())) return null;
    return trimmed;
}

function parserEntierPositif(value) {
    const n = Number(value);
    return Number.isInteger(n) && n > 0 ? n : null;
}

function parserEntierNonNegatif(value) {
    const n = Number(value);
    return Number.isInteger(n) && n >= 0 ? n : null;
}

function parserNombreNonNegatif(value) {
    const n = Number(value);
    return Number.isFinite(n) && n >= 0 ? n : null;
}

function versDateSql(value) {
    if (!value) return null;
    return value.toISOString().slice(0, 10);
}

module.exports = {
    parserDateSql,
    parserEntierPositif,
    parserEntierNonNegatif,
    parserNombreNonNegatif,
    versDateSql,
};

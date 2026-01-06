export const getCanonicalName = (name, aliasMap) => {
    let visited = new Set();
    let current = name;
    while (aliasMap && aliasMap[current] && !visited.has(current)) {
        visited.add(current);
        current = aliasMap[current];
    }
    return current;
};

const isTest = process.env.BABEL_ENV === "test" || process.env.NODE_ENV === "test";

module.exports = {
    presets: isTest
        ? [
            ["@babel/preset-env", { targets: { node: "current" } }],
            ["@babel/preset-react", { runtime: "automatic" }],
        ]
        : [["next/babel", { "preset-react": { runtime: "automatic" } }]],
};

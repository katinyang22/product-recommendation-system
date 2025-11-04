module.exports = {
    globDirectory: "build/",
    globPatterns: [
        "**/*.{html,js,css,png,svg,json}"
    ],
    swDest: "build/sw.js",
    clientsClaim: true,
    skipWaiting: true,
    runtimeCaching: [{
        urlPattern: /\.(?:png|jpg|jpeg|svg|gif)$/,
        handler: "CacheFirst",
        options: {
            cacheName: "images",
            expiration: { maxEntries: 50 }
        }
    },{
        urlPattern: new RegExp("^https?://localhost:5000/"),
        handler: "NetworkFirst",
        options: { cacheName: "api" }
    }]
};

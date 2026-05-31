import mongoose from "mongoose";

const connectDB = async () => {
  const mongoUri = (process.env.MONGO_URI || "").trim();
  if (!mongoUri) {
    console.error("MongoDB connection error: MONGO_URI is not defined");
    return;
  }

  // Normalize URI: drop trailing slash and avoid double DB path.
  let uri = mongoUri.endsWith("/") ? mongoUri.slice(0, -1) : mongoUri;

  // Add default database if one is not specified.
  const uriAfterHost = uri.replace(/^mongodb(?:\+srv)?:\/\//, "");
  if (!uriAfterHost.includes("/")) {
    uri = `${uri}/note-app`;
  }

  const options = {
    dbName: "note-app",
  };

  const connectOnce = async (connUri) => {
    try {
      await mongoose.connect(connUri, options);
      console.log("MongoDB connected successfully");
      return true;
    } catch (error) {
      console.error("MongoDb connection error", error);
      return false;
    }
  };

  if (await connectOnce(uri)) return;

  if (uri.startsWith("mongodb+srv://")) {
    console.warn("SRV connection failed. Trying plain mongodb:// format as fallback.");
    const plainUri = uri.replace("mongodb+srv://", "mongodb://");
    await connectOnce(plainUri);
  }
};

export default connectDB;
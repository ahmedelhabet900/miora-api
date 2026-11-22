import { connect } from "mongoose";
const connectDB = async () => {
  try {
    await connect(process.env.MONGO_URL);
    serverSelectionTimeoutMS: 5000,
    console.log("Database connected");
  } catch (error) {
    console.log(error.message);
    process.exit(1);
  }
};
export default connectDB;

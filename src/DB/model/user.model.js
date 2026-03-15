import mongoose from "mongoose";
import {
  genderEnum,
  providerEnum,
  roleEnum,
} from "../../common/enums/user.enum.js";

const userSchema = new mongoose.Schema(
  {
    firstName: {
      type: String,
      // required: true,
      minLength: 2,
      maxLength: 200,
      trim: true,
    },
    lastName: {
      type: String,
      // required: true,
      minLength: 2,
      maxLength: 200,
      trim: true,
    },
    username: {
      type: String,
      // required: true,
      minLength: 2,
      maxLength: 200,
      trim: true,
    },

    email: { type: String, unique: true, required: true },
    gender: {
      type: Number,
      enum: Object.values(genderEnum.Male),
      default: genderEnum.Male,
    },

    provider: {
      type: Number,
      enum: Object.values(providerEnum),
      default: providerEnum.System,
    },

    role: {
      type: String,
      enum: Object.values(roleEnum),
      default: roleEnum.User,
    },

    password: {
      type: String,
      // required: () => {        //!الـ required اللي انت كتبته للـ password ماينفعش يكون arrow function.

      //   //^ 3mltha function btrg3 true aw false b7es en lw heya system kda m7tag password lw gmail msh m7taga password 3shan bi3ml login 3la tol
      //   // !Arrow function مش عندها this الخاص بالـ document، فبيطلع undefined.

      //   // this.provider == providerEnum.System; //! mn 8ir return msh 7trg3 la true wla false
      //   return this.provider === providerEnum.System;
      // },
      required: function () {
        return this.provider === providerEnum.System;
      },
    },
    phoneNo: { type: String },
    confirmEmail: { type: Boolean, default: false },
    changeCreadentialsTime: { type: Boolean },
    coverProfilePictures: [String],
    profilePicture: String, //^ lma el sora btegy tt5zn bi5zn link el sora msh el sora nfsha,
  },
  {
    collection: "Saraha_APP",
    timestamps: true,
    strict: true,
    strictQuery: true,
    optimisticConcurrency: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  },
);

userSchema
  .virtual("fullName")
  .get(function () {
    return this.firstName + " " + this.lastName;
    // <<<<<<<< m3 virtual lazm a5ly el required:false >>>>>>>
  })
  .set(function (v) {
    const [firstName, lastName] = v.split(" ");
    this.set("firstName", firstName);
    this.set("lastName", lastName);
  });

export const userModel =
  mongoose.models.User || mongoose.model("User", userSchema);

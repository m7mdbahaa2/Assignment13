import { userModel } from "../../DB/model/user.model.js";
import * as DB_Repo from "../../DB/index.js";
import { compare, hash } from "bcrypt";
import CryptoJS from "crypto-js";
import jwt from "jsonwebtoken";
import { providerEnum, roleEnum } from "../../common/enums/user.enum.js";
import { TokenType } from "../../common/enums/token.enum.js";
import { OAuth2Client } from "google-auth-library";
import {
  Encryption_Access_key_Admin,
  Encryption_Access_key_User,
  Encryption_Refresh_key_Admin,
  Encryption_Refresh_key_User,
  SALT_ROUND,
  Secret_key,
} from "../../../config/config.service.js";

export const signup = async (inputs) => {
  const { email, password, phoneNo } = inputs;

  //   const emailExist = await userModel.findOne({ email });
  const emailExist = await DB_Repo.findOne({
    model: userModel,
    filters: { email },
  });

  const encryptedPhone = CryptoJS.AES.encrypt(phoneNo, Secret_key).toString();

  if (emailExist) {
    throw new Error("Email is exist");
  }
  const hashedPassword = await hash(password, SALT_ROUND);
  /* >>><<<<>>>><<<<  password = hashedPassword; // da 8lt gedn 3shan kan const abl kda minf3sh a3mlo re-assign >> el 7l eny a2ol el password da b el hashed pass ely 3ndy  */
  //   const user = await userModel.create({ email, password });
  const user = await DB_Repo.create({
    model: userModel,
    options: { email, password: hashedPassword, phoneNo: encryptedPhone },
  });
  return user;
};

export const signin = async (inputs) => {
  const { email, password } = inputs;
  const emailExist = await DB_Repo.findOne({
    model: userModel,
    filters: { email },
  });
  if (!emailExist) {
    throw new Error("email not found");
  }
  // const checkPassword = await compare(password, hashedPassword);
  const checkPassword = await compare(
    password,
    //     user.password /*><><><TAKE CARE:><><> hena b3ml check ben el password ely lsa gayly dlw2ty mn el data bta3t el-body m3 el password ely mt5zn gowa el user */,
    // // 5ly balk hena ana 3amlo emailExist msh user f el mfrod a3ml check 3la emailExist.password msh user.password 3shan el email exist howa kda ely mask el email w feh el data ba3to
    emailExist.password,
  );
  if (!checkPassword) {
    throw new Error("Invalid Password");
  }

  // // Decrypt
  var originalPhoneNo = CryptoJS.AES.decrypt(
    emailExist.phoneNo,
    Secret_key,
  ).toString(CryptoJS.enc.Utf8);

  emailExist.phoneNo = originalPhoneNo; //lw 3aml destruct zay """signup""" msh 7tnf3 kda,, sa3tha 73mlha reassign gowa el object {emailExist.phoneNo : originalPhoneNo}

  let access_signature = "";
  let refresh_signature = "";
  switch (emailExist.role) {
    case roleEnum.User:
      access_signature = Encryption_Access_key_User;
      refresh_signature = Encryption_Refresh_key_User;
      break;

    case roleEnum.Admin:
      access_signature = Encryption_Access_key_Admin;
      refresh_signature = Encryption_Refresh_key_Admin;
      break;
  }

  var access_token = jwt.sign(
    { subject: emailExist._id },
    access_signature /*//!static key */,
    {
      // noTimestamp: true,
      audience: [emailExist.role, TokenType.access], // "access" de el tokenType bta3 el signature w 3mlto 3shan a2dr mn 5lalo a7dd da token el access wla el refresh
      // expiresIn: 10, //10 Sec
      expiresIn: 60 * 15, //60*15 Sec = 15 minutes
    },
  );
  var refresh_token = jwt.sign(
    { subject: emailExist._id },
    refresh_signature /*//!static key */,
    {
      audience: [emailExist.role, TokenType.refresh],
      expiresIn: "1y", //1 Year
    },
  );
  console.log({ emailExist });

  // return emailExist;
  // return emailExist; // msh 7rg3 userData tany abdn, b3d kda brg3 el token
  // console.log(token);

  return { access_token, refresh_token };
};

export const getToken = async (idToken) => {
  const client = new OAuth2Client();
  //! kont 3amlha gowa function zay el webSite (copy,paste) f lazm a3ml call lel function kda b3d lma a5ls kol 7aga >> el s7 shel el function ana 3shan lma ados 3la el button ysht8l el code 3la tol
  // async function verify() {
  //   const ticket = await client.verifyIdToken({
  //     idToken,
  //     audience:
  //       "905435648785-h4o7bnprocue7pf5lcgenkn6a729014r.apps.googleusercontent.com",

  //     /* Specify the WEB_CLIENT_ID of the app that accesses the backend
  //      Or, if multiple clients access the backend:
  //     WEB_CLIENT_ID_1, WEB_CLIENT_ID_2, WEB_CLIENT_ID_3] */
  //   });

  //   const payload = ticket.getPayload();
  //   // This ID is unique to each Google Account, making it suitable for use as a primary key
  //   // during account lookup. Email is not a good choice because it can be changed by the user.

  //   const userid = payload["sub"];
  //   // If the request specified a Google Workspace domain:
  //   // const domain = payload['hd'];
  //   console.log({ userid });
  // }
  const ticket = await client.verifyIdToken({
    idToken,
    audience:
      "905435648785-h4o7bnprocue7pf5lcgenkn6a729014r.apps.googleusercontent.com",

    /* Specify the WEB_CLIENT_ID of the app that accesses the backend
       Or, if multiple clients access the backend:
      WEB_CLIENT_ID_1, WEB_CLIENT_ID_2, WEB_CLIENT_ID_3] */
  });

  const payload = ticket.getPayload();
  // This ID is unique to each Google Account, making it suitable for use as a primary key
  // during account lookup. Email is not a good choice because it can be changed by the user.
  console.log({ payload });
  return payload;
};

// //! ده بايظ مش شغال مش عارف الغلط فين ,, اللي شغال جي بي تي عدل فيه بس مش عارف اوصل هو عدل ايه
// export const signupWithGmail = async (bodyData) => {
//   // console.log({ bodyData });
//   const { idToken } = bodyData;
//   const googleToken = await getToken(idToken);
//   console.log({ googleToken });

//   /*  ///^ el response ely galy w73ml destruct lel 3ayzo menoo
//   payload: {
//     iss: 'https://accounts.google.com',
//     azp: '905435648785-h4o7bnprocue7pf5lcgenkn6a729014r.apps.googleusercontent.com',
//     aud: '905435648785-h4o7bnprocue7pf5lcgenkn6a729014r.apps.googleusercontent.com',
//     sub: '113880125072326717449',
//     email: 'ghadagalalgoda@gmail.com',
//     email_verified: true,
//     nbf: 1773533259,
//     name: 'Ghada Galal',
//     picture: 'https://lh3.googleusercontent.com/a/ACg8ocJJkEIVz8nBPQcoobcfduCl51yBfzzXu_N7-QZuTRO1LI5jNQ=s96-c',
//     given_name: 'Ghada',
//     family_name: 'Galal',
//     iat: 1773533559,
//     exp: 1773537159,
//     jti: '6d86ed31f6bfb99d86cce695662516b8bd975839'
//   }
//  */
//   try {
//     if (!googleToken.email_verified) {
//       throw new Error("Email must be verified");
//     }
//   } catch (err) {
//     console.error("Signup error:", err);
//     return { error: err.message || "Internal server error" };
//   }
//   const user = await DB_Repo.findOne({
//     model: userModel,
//     filters: { email: googleToken.email },
//   });

//   console.log({ user });

//   if (user) {
//     //^kda da m3nah en el email da msgl 3ndy abl kda
//     if (user.provider == providerEnum.System) {
//       //^ da f 7alt en howa msgl f el system f kda leh password y3ml login beh
//       //! user.provier >>>> m3rfsh gt mnin ??????
//       return { message: "Login with your password" };
//     } else {
//       return { message: "Login with Google" };
//     }
//     //^lw el provider msh system f kda el provider google f y3ml login 3la tool
//   }

//   //^ lw el user msh mwogd y3ny msh msgl abl kda f y3ml signUp 3ady
//   const newUser = await DB_Repo.create({
//     model: userModel,
//     options: {
//       //! 5ly balk el keys lazm tkon nfs ely f el schema msh ay keys w 5las w el values mn el object ely gayly feh response googleToken
//       username: googleToken.name,
//       email: googleToken.email,
//       profilePicture: googleToken.picture,
//       provider: providerEnum.Google, //* da 3shan a3rf el user da 3aml signUp b eh w hena howa 3aml b google button f el provider google msh system f msh 77tag eny ad5l password
//       confirmEmail: true,
//     },
//   });

//   return newUser;
//   // // If the request specified a Google Workspace domain:
//   // // const domain = payload['hd'];
//   // console.log({ userid });
// };

export const loginWithGmail = async (token) => {
  const payload = await getToken(token);

  if (!payload.email_verified) {
    throw new Error("Email must be verified");
  }

  const user = await DB_Repo.findOne({
    model: userModel,
    filters: {
      email: payload.email,
      provider: providerEnum.Google,
    },
  });

  console.log({ user });

  if (!user) {
    // return await signupWithGmail(token);//! signupWithGmail تتوقع object فيه idToken لكن أنت مررت string.
    return await signupWithGmail({ idToken: token }); //!3aml destruct lel "idToken" f ab3t (idToken: value)
  }
  let access_signature = "";
  let refresh_signature = "";

  console.log("Type of user.role:", typeof user.role, user.role); //^ number ولا string
  // switch (user.role) {//!de 8lt 3shan heya btegy '0' w f enum m5zna 0 f (0!=0) btegy 8lt >> el s7 a7wlha l number 3shan tkon 0=0
  switch (Number(user.role)) {
    case roleEnum.User:
      access_signature = Encryption_Access_key_User;
      refresh_signature = Encryption_Refresh_key_User;
      break;

    case roleEnum.Admin:
      access_signature = Encryption_Access_key_Admin;
      refresh_signature = Encryption_Refresh_key_Admin;
      break;
  }

  var access_token = jwt.sign({ subject: user._id }, access_signature, {
    audience: [user.role, TokenType.access],
    expiresIn: 60 * 15,
  });
  var refresh_token = jwt.sign({ subject: user._id }, refresh_signature, {
    audience: [user.role, TokenType.refresh],
    expiresIn: "1y",
  });

  return { access_token, refresh_token };
};

export const signupWithGmail = async (bodyData) => {
  try {
    const { idToken } = bodyData;
    const googleToken = await getToken(idToken);

    if (!googleToken.email_verified) {
      throw new Error("Email must be verified");
    }

    const user = await DB_Repo.findOne({
      model: userModel,
      filters: { email: googleToken.email },
    });

    if (user) {
      if (user.provider === providerEnum.System) {
        return { message: "Login with your password" };
      } else {
        return await loginWithGmail(idToken);
      }
    }

    const newUser = await DB_Repo.create({
      model: userModel,
      options: {
        username: googleToken.name,
        email: googleToken.email,
        profilePicture: googleToken.picture,
        provider: providerEnum.Google,
        confirmEmail: true,
      },
    });

    // return { message: "User created", user: newUser };//! 3shan yb3t el token lma a3ml signUp a3ml login b3dha 3la tol
    return await loginWithGmail(idToken);
  } catch (err) {
    console.error("Signup error:", err);
    return { error: err.message || "Internal server error" };
  }
};

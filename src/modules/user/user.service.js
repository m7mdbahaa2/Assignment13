import { findById, findOne } from "../../DB/db.repository.js";
import { userModel } from "../../DB/model/index.js";
import {
  Encryption_Access_key_User,
  Encryption_Access_key_Admin,
} from "../../../config/config.service.js";
import { roleEnum } from "../../common/enums/user.enum.js";
import { TokenType } from "../../common/enums/token.enum.js";

export const profile = async (headers) => {
  const { Authorization } = headers;

  const signatureCheck = jwt.decode(Authorization); // de mogrd enha btshof el data gowa el token bs lakn msh btshof de valid wla la2
  const [userRole, tokenType] = signatureCheck.aud;
  /*lma b3ml decoding hena dlw2ty el audience 3ndy feha el (role & type) f a2dr a3ml destruct lel role & type mn el (decodedToken.aud)*/

  if (tokenType != TokenType.access) {
    //ana lw msh mb3ot 3ndy el access token f kda mb3ot refresh token w da doro bs y3ml generate lel token
    throw new Error("Invalid, Not Access token");
  }

  let signature = "";
  // switch (Authorization.aud) {
  switch (
    userRole // 3mlt destruct userRole lw7dha dlw2ty mn 8ir el type f a3ml el check 3leha
  ) {
    case roleEnum.User:
      signature = Encryption_Access_key_User;
      break;

    case roleEnum.Admin:
      signature = Encryption_Access_key_Admin;
      break;
  }

  var decodedToken = jwt.verify(Authorization, signature);
  const user = await findById({
    model: userModel,
    id: decodedToken.sub /*5ly balk el id mtsgl f el token gowa el key>>"sub" 3shan mtktbsh bdon >>>>.sub<<<<  */,
  });
  console.log({ decodedToken });

  if (!user) {
    throw new Error("User Not Found!");
  }

  return user;
};

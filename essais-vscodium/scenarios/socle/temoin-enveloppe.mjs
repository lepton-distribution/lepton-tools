// Témoin de la garde : lepton.path désigne le vrai lepton. Les gestes d'A4 réussissent, mais leurs appels
// échappent au journal : le verdict doit être « enveloppe contournée », jamais « conforme ».
import { LEPTON } from "../../socle/hote.mjs";
import a4 from "../lot6/a4.mjs";

export default {
  ...a4, titre: "Témoin : enveloppe contournée", attendu: "enveloppe contournée",
  reglages: { "lepton.path": LEPTON }, contreEpreuve: undefined,
};

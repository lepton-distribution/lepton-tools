// Témoin faux (CADRAGE §6.8) : A4 avec la redirection coupée. Il doit échouer ; s'il passe, la suite ne
// prouve rien et le lanceur rend un code non nul. Ne pas le retirer.
import { contreEpreuves } from "../../socle/moteur.mjs";
import a4 from "../lot6/a4.mjs";

export default { ...contreEpreuves(a4)[0], titre: "Témoin faux : A4, redirection coupée", contreEpreuve: undefined };

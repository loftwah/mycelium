from pathlib import Path
import sys
src=Path(sys.argv[1]).read_text()
body=src[src.index('const storedEdit ='):src.index('/** Only an ordinary member')]
Path("store.ts").write_text("""
import * as z from "zod";
import {backgroundOriginSchema} from "@fungi.computer/puffball/background-replay";
import {fileSaveInput, pendingFileEdit} from "@fungi.computer/agar/roles/files";
import {AppMethodRefusal} from "@fungi.computer/agar/backend-definition";
"""+body)

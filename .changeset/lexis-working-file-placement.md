---
"@oscaner-skills/lexis": minor
---

The seven genre skills now place the working markdown file by default beside the finished file: same directory, the finished file's name with a `-working.md` suffix. The author's explicitly named path always wins; when the finished-file path is not given, the skill asks for it once at planning, then derives and writes the working file and tells the author where it landed instead of asking for the working-file path separately. When the derived path already exists the author is asked once whether to continue that file or choose another. The working file is ordinary repository content and stays in place after delivery, and the skills execute no git commands and do not delete or move it unless the author asks.

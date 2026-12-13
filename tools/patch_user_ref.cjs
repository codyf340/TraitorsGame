const fs = require('fs');
let code = fs.readFileSync('App.tsx', 'utf8');
code = code.replace("const [user, setUser] = useState<UserProfile | null>(null);", 
"const [user, setUser] = useState<UserProfile | null>(null);\n  const userRef = useRef<UserProfile | null>(null);\n  useEffect(() => { userRef.current = user; }, [user]);");
code = code.replace("const storedUserRaw = localStorage.getItem('currentUser');", "const storedUserRaw = userRef.current;");
code = code.replace("if (storedUserRaw) {", "if (userRef.current) {");
code = code.replace("const u = JSON.parse(storedUserRaw);", "const u = userRef.current;");
fs.writeFileSync('App.tsx', code);

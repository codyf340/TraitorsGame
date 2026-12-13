const fs = require('fs');
let code = fs.readFileSync('App.tsx', 'utf8');
code = code.replace("import React, { useState, useEffect } from 'react';", "import React, { useState, useEffect, useRef } from 'react';");
fs.writeFileSync('App.tsx', code);

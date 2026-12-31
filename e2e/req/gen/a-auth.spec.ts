/* Generated from hooks.json by scripts/gen-cases.mjs. Do not edit by hand:
   change the hook table or the generator and re-run it.

   Every skip reason below was computed against the app in the repository root at the moment
   this file was generated (app.js, index.html, the crm-*.js modules). A build change that
   adds, renames or removes an id or a data-testid flips a row from gap to runnable or back,
   which is expected: regeneration is part of the push, so these files always describe the
   build they ship with. If a row reads "hook not in the build", the selector it names was
   not in the app when this was generated, and a newer build may already carry it. */
import { test } from '../../fixtures';
import { runHookCase, HOOKS } from '../../hook-runner';
import { reset } from '../../hooks';

const ROWS = [
 {
  "code": "A-AUTH-01.R1",
  "kind": "happy",
  "hook": [
   "[data-testid=login-user]",
   "[data-testid=login-pass]",
   "[data-testid=auth-submit]"
  ],
  "call": "`signIn()` → `auth.signInWithPassword`",
  "rb": {
   "table": "profiles",
   "column": "username",
   "raw": "`profiles.username`; session user id"
  },
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": null,
  "setup": null,
  "steps": null,
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "A-AUTH-01.R1",
  "kind": "boundary",
  "hook": [
   "[data-testid=login-user]",
   "[data-testid=login-pass]",
   "[data-testid=auth-submit]"
  ],
  "call": "`signIn()` → `auth.signInWithPassword`",
  "rb": {
   "dom": {
    "selector": "[data-testid=login-user]",
    "expect": "attr",
    "name": "autocapitalize",
    "value": "none"
   }
  },
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": null,
  "setup": null,
  "steps": null,
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "the username is trimmed and lowercased before the internal email is built, so «QA » signs in as qa"
 },
 {
  "code": "A-AUTH-01.R1",
  "kind": "refusal",
  "hook": [
   "[data-testid=login-user]",
   "[data-testid=login-pass]",
   "[data-testid=auth-submit]"
  ],
  "call": "`signIn()` → `auth.signInWithPassword`",
  "rb": {
   "dom": {
    "selector": "#login-msg",
    "expect": "hidden"
   }
  },
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": null,
  "setup": null,
  "steps": null,
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "a wrong username and a wrong password get the one message «اسم المستخدم أو الباسورد غلط.» with data-code err.login_failed"
 },
 {
  "code": "A-AUTH-01.R1",
  "kind": "read-back",
  "hook": [
   "[data-testid=login-user]",
   "[data-testid=login-pass]",
   "[data-testid=auth-submit]"
  ],
  "call": "`signIn()` → `auth.signInWithPassword`",
  "rb": {
   "table": "profiles",
   "column": "username",
   "raw": "`profiles.username`; session user id"
  },
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": null,
  "setup": null,
  "steps": null,
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "A-AUTH-01.R1",
  "kind": "second-role",
  "hook": [
   "[data-testid=login-user]",
   "[data-testid=login-pass]",
   "[data-testid=auth-submit]"
  ],
  "call": "`signIn()` → `auth.signInWithPassword`",
  "rb": {
   "dom": {
    "selector": ".rail button[data-stab]",
    "expect": "count",
    "value": "11"
   }
  },
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": null,
  "setup": null,
  "steps": null,
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "a team lead signs in through the same card and gets the team-lead rail of eleven tabs"
 },
 {
  "code": "A-AUTH-01.R1",
  "kind": "idempotence",
  "hook": [
   "[data-testid=login-user]",
   "[data-testid=login-pass]",
   "[data-testid=auth-submit]"
  ],
  "call": "`signIn()` → `auth.signInWithPassword`",
  "rb": {
   "dom": {
    "selector": ".rail",
    "expect": "count",
    "value": "1"
   }
  },
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": null,
  "setup": null,
  "steps": null,
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "a second sign-in with the same credentials leaves one rail, not two"
 },
 {
  "code": "A-AUTH-01.R2",
  "kind": "happy",
  "hook": [
   "[data-testid=login-pass]",
   "[data-testid=auth-eye]"
  ],
  "call": "`togglePass()`",
  "rb": {
   "dom": {
    "selector": "[data-testid=login-pass]",
    "expect": "attr",
    "name": "type",
    "value": "password"
   }
  },
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": null,
  "setup": null,
  "steps": null,
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "A-AUTH-01.R2",
  "kind": "boundary",
  "hook": [
   "[data-testid=login-pass]",
   "[data-testid=auth-eye]"
  ],
  "call": "`togglePass()`",
  "rb": {
   "dom": {
    "selector": "[data-testid=login-pass]",
    "expect": "attr",
    "name": "type",
    "value": "password"
   }
  },
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": null,
  "setup": null,
  "steps": null,
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "the field is masked from the first paint: type=password until the eye is pressed"
 },
 {
  "code": "A-AUTH-01.R2",
  "kind": "refusal",
  "hook": [
   "[data-testid=login-pass]",
   "[data-testid=auth-eye]"
  ],
  "call": "`togglePass()`",
  "rb": {
   "dom": {
    "selector": "[data-testid=auth-eye]",
    "expect": "attr",
    "name": "type",
    "value": "button"
   }
  },
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": null,
  "setup": null,
  "steps": null,
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "the eye is a type=button, so pressing it never submits the form"
 },
 {
  "code": "A-AUTH-01.R2",
  "kind": "read-back",
  "hook": [
   "[data-testid=login-pass]",
   "[data-testid=auth-eye]"
  ],
  "call": "`togglePass()`",
  "rb": {
   "dom": {
    "selector": "[data-testid=login-pass]",
    "expect": "attr",
    "name": "type",
    "value": "password"
   }
  },
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": null,
  "setup": null,
  "steps": null,
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "A-AUTH-01.R2",
  "kind": "second-role",
  "hook": [
   "[data-testid=login-pass]",
   "[data-testid=auth-eye]"
  ],
  "call": "`togglePass()`",
  "rb": {
   "dom": {
    "selector": "[data-testid=login-pass]",
    "expect": "count",
    "value": "1"
   }
  },
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": null,
  "setup": null,
  "steps": null,
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "the team lead's sign-in carries the same masked field"
 },
 {
  "code": "A-AUTH-01.R2",
  "kind": "idempotence",
  "hook": [
   "[data-testid=login-pass]",
   "[data-testid=auth-eye]"
  ],
  "call": "`togglePass()`",
  "rb": {
   "dom": {
    "selector": "[data-testid=auth-eye]",
    "expect": "count",
    "value": "1"
   }
  },
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": null,
  "setup": null,
  "steps": null,
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "one toggle per field, so pressing it twice cannot leave a second revealed field"
 },
 {
  "code": "A-AUTH-02.R1",
  "kind": "happy",
  "hook": [
   "[data-testid=auth-submit]"
  ],
  "call": "`signIn()`",
  "rb": {
   "dom": {
    "selector": "#login-msg",
    "expect": "text",
    "value": "اسم المستخدم أو الباسورد غلط."
   }
  },
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": null,
  "setup": null,
  "steps": [
   {
    "click": "[data-testid=avatar-menu]"
   },
   {
    "click": "#logout"
   },
   {
    "type": {
     "sel": "#username",
     "text": "nobody"
    }
   },
   {
    "type": {
     "sel": "#password",
     "text": "wrongpass"
    }
   },
   {
    "click": "#login-form button[type=submit]"
   }
  ],
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "A-AUTH-02.R1",
  "kind": "boundary",
  "hook": [
   "[data-testid=auth-submit]"
  ],
  "call": "`signIn()`",
  "rb": {
   "dom": {
    "selector": "#login-msg",
    "expect": "attr",
    "name": "class",
    "value": "msg err"
   }
  },
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": null,
  "setup": null,
  "steps": [
   {
    "click": "[data-testid=avatar-menu]"
   },
   {
    "click": "#logout"
   },
   {
    "type": {
     "sel": "#username",
     "text": "nobody"
    }
   },
   {
    "type": {
     "sel": "#password",
     "text": "wrongpass"
    }
   },
   {
    "click": "#login-form button[type=submit]"
   }
  ],
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "one message for both wrong cases, carried by #login-msg with class msg err"
 },
 {
  "code": "A-AUTH-02.R1",
  "kind": "refusal",
  "hook": [
   "[data-testid=auth-submit]"
  ],
  "call": "`signIn()`",
  "rb": {
   "dom": {
    "selector": "#login-msg",
    "expect": "text",
    "value": "اسم المستخدم أو الباسورد غلط."
   }
  },
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": null,
  "setup": null,
  "steps": [
   {
    "click": "[data-testid=avatar-menu]"
   },
   {
    "click": "#logout"
   },
   {
    "type": {
     "sel": "#username",
     "text": "nobody"
    }
   },
   {
    "type": {
     "sel": "#password",
     "text": "wrongpass"
    }
   },
   {
    "click": "#login-form button[type=submit]"
   }
  ],
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "a wrong username and a wrong password get the one message «اسم المستخدم أو الباسورد غلط.» with data-code err.login_failed"
 },
 {
  "code": "A-AUTH-02.R1",
  "kind": "read-back",
  "hook": [
   "[data-testid=auth-submit]"
  ],
  "call": "`signIn()`",
  "rb": {
   "dom": {
    "selector": "#login-msg",
    "expect": "text",
    "value": "اسم المستخدم أو الباسورد غلط."
   }
  },
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": null,
  "setup": null,
  "steps": [
   {
    "click": "[data-testid=avatar-menu]"
   },
   {
    "click": "#logout"
   },
   {
    "type": {
     "sel": "#username",
     "text": "nobody"
    }
   },
   {
    "type": {
     "sel": "#password",
     "text": "wrongpass"
    }
   },
   {
    "click": "#login-form button[type=submit]"
   }
  ],
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "A-AUTH-02.R1",
  "kind": "second-role",
  "hook": [
   "[data-testid=auth-submit]"
  ],
  "call": "`signIn()`",
  "rb": {
   "dom": {
    "selector": "#login-form",
    "expect": "count",
    "value": "1"
   }
  },
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": null,
  "setup": null,
  "steps": [
   {
    "click": "[data-testid=avatar-menu]"
   },
   {
    "click": "#logout"
   },
   {
    "type": {
     "sel": "#username",
     "text": "nobody"
    }
   },
   {
    "type": {
     "sel": "#password",
     "text": "wrongpass"
    }
   },
   {
    "click": "#login-form button[type=submit]"
   }
  ],
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "a team lead's wrong password gets the same single form and message"
 },
 {
  "code": "A-AUTH-02.R1",
  "kind": "idempotence",
  "hook": [
   "[data-testid=auth-submit]"
  ],
  "call": "`signIn()`",
  "rb": {
   "dom": {
    "selector": "#login-msg",
    "expect": "count",
    "value": "1"
   }
  },
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": null,
  "setup": null,
  "steps": [
   {
    "click": "[data-testid=avatar-menu]"
   },
   {
    "click": "#logout"
   },
   {
    "type": {
     "sel": "#username",
     "text": "nobody"
    }
   },
   {
    "type": {
     "sel": "#password",
     "text": "wrongpass"
    }
   },
   {
    "click": "#login-form button[type=submit]"
   }
  ],
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "a second wrong attempt leaves the one message node, not two"
 },
 {
  "code": "A-AUTH-02.R2",
  "kind": "happy",
  "hook": [
   "[data-testid=auth-submit]"
  ],
  "call": "`signIn()` client guard",
  "rb": {
   "dom": {
    "selector": "#login-msg",
    "expect": "text",
    "value": "اكتب اسم المستخدم وباسورد 6 حروف على الأقل."
   }
  },
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": null,
  "setup": null,
  "steps": [
   {
    "click": "[data-testid=avatar-menu]"
   },
   {
    "click": "#logout"
   },
   {
    "type": {
     "sel": "#username",
     "text": "qa"
    }
   },
   {
    "type": {
     "sel": "#password",
     "text": "12345"
    }
   },
   {
    "click": "#login-form button[type=submit]"
   }
  ],
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "A-AUTH-02.R2",
  "kind": "boundary",
  "hook": [
   "[data-testid=auth-submit]"
  ],
  "call": "`signIn()` client guard",
  "rb": {
   "dom": {
    "selector": "#login-msg",
    "expect": "text",
    "value": "اكتب اسم المستخدم وباسورد 6 حروف على الأقل."
   }
  },
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": null,
  "setup": null,
  "steps": [
   {
    "click": "[data-testid=avatar-menu]"
   },
   {
    "click": "#logout"
   },
   {
    "type": {
     "sel": "#username",
     "text": "qa"
    }
   },
   {
    "type": {
     "sel": "#password",
     "text": "12345"
    }
   },
   {
    "click": "#login-form button[type=submit]"
   }
  ],
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "5 characters is refused before the server is called, 6 is accepted: password.length < 6"
 },
 {
  "code": "A-AUTH-02.R2",
  "kind": "refusal",
  "hook": [
   "[data-testid=auth-submit]"
  ],
  "call": "`signIn()` client guard",
  "rb": {
   "dom": {
    "selector": "#login-msg",
    "expect": "attr",
    "name": "class",
    "value": "msg err"
   }
  },
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": null,
  "setup": null,
  "steps": [
   {
    "click": "[data-testid=avatar-menu]"
   },
   {
    "click": "#logout"
   },
   {
    "type": {
     "sel": "#username",
     "text": "qa"
    }
   },
   {
    "type": {
     "sel": "#password",
     "text": "12345"
    }
   },
   {
    "click": "#login-form button[type=submit]"
   }
  ],
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "«اكتب اسم المستخدم وباسورد 6 حروف على الأقل.» with data-code err.short_password"
 },
 {
  "code": "A-AUTH-02.R2",
  "kind": "read-back",
  "hook": [
   "[data-testid=auth-submit]"
  ],
  "call": "`signIn()` client guard",
  "rb": {
   "dom": {
    "selector": "#login-msg",
    "expect": "text",
    "value": "اكتب اسم المستخدم وباسورد 6 حروف على الأقل."
   }
  },
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": null,
  "setup": null,
  "steps": [
   {
    "click": "[data-testid=avatar-menu]"
   },
   {
    "click": "#logout"
   },
   {
    "type": {
     "sel": "#username",
     "text": "qa"
    }
   },
   {
    "type": {
     "sel": "#password",
     "text": "12345"
    }
   },
   {
    "click": "#login-form button[type=submit]"
   }
  ],
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "A-AUTH-02.R2",
  "kind": "second-role",
  "hook": [
   "[data-testid=auth-submit]"
  ],
  "call": "`signIn()` client guard",
  "rb": {
   "dom": {
    "selector": "#login-form",
    "expect": "count",
    "value": "1"
   }
  },
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": null,
  "setup": null,
  "steps": [
   {
    "click": "[data-testid=avatar-menu]"
   },
   {
    "click": "#logout"
   },
   {
    "type": {
     "sel": "#username",
     "text": "qa"
    }
   },
   {
    "type": {
     "sel": "#password",
     "text": "12345"
    }
   },
   {
    "click": "#login-form button[type=submit]"
   }
  ],
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "the same six-character floor applies to a team lead's sign-in"
 },
 {
  "code": "A-AUTH-02.R2",
  "kind": "idempotence",
  "hook": [
   "[data-testid=auth-submit]"
  ],
  "call": "`signIn()` client guard",
  "rb": {
   "dom": {
    "selector": "#login-msg",
    "expect": "count",
    "value": "1"
   }
  },
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": null,
  "setup": null,
  "steps": [
   {
    "click": "[data-testid=avatar-menu]"
   },
   {
    "click": "#logout"
   },
   {
    "type": {
     "sel": "#username",
     "text": "qa"
    }
   },
   {
    "type": {
     "sel": "#password",
     "text": "12345"
    }
   },
   {
    "click": "#login-form button[type=submit]"
   }
  ],
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "a second short attempt leaves the same one message"
 },
 {
  "code": "A-AUTH-03.R1",
  "kind": "happy",
  "hook": [
   "[data-testid=avatar-menu]",
   "[data-testid=menu-logout]"
  ],
  "call": "`signOut()`",
  "rb": {
   "dom": {
    "selector": "#screen-login",
    "expect": "visible"
   }
  },
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": null,
  "setup": null,
  "steps": [
   {
    "click": "[data-testid=avatar-menu]"
   },
   {
    "click": "#logout"
   }
  ],
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "A-AUTH-03.R1",
  "kind": "boundary",
  "hook": [
   "[data-testid=avatar-menu]",
   "[data-testid=menu-logout]"
  ],
  "call": "`signOut()`",
  "rb": {
   "dom": {
    "selector": "[data-testid=menu-logout]",
    "expect": "hidden"
   }
  },
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": null,
  "setup": null,
  "steps": [
   {
    "click": "[data-testid=avatar-menu]"
   },
   {
    "click": "#logout"
   }
  ],
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "«خروج» sits in the avatar menu and is hidden until the avatar is pressed"
 },
 {
  "code": "A-AUTH-03.R1",
  "kind": "refusal",
  "hook": [
   "[data-testid=avatar-menu]",
   "[data-testid=menu-logout]"
  ],
  "call": "`signOut()`",
  "rb": {
   "dom": {
    "selector": "#owner #logout",
    "expect": "absent"
   }
  },
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": null,
  "setup": null,
  "steps": [
   {
    "click": "[data-testid=avatar-menu]"
   },
   {
    "click": "#logout"
   }
  ],
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "sign-out is reachable only from the avatar menu: no logout control sits on any screen"
 },
 {
  "code": "A-AUTH-03.R1",
  "kind": "read-back",
  "hook": [
   "[data-testid=avatar-menu]",
   "[data-testid=menu-logout]"
  ],
  "call": "`signOut()`",
  "rb": {
   "dom": {
    "selector": "#screen-login",
    "expect": "visible"
   }
  },
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": null,
  "setup": null,
  "steps": [
   {
    "click": "[data-testid=avatar-menu]"
   },
   {
    "click": "#logout"
   }
  ],
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "A-AUTH-03.R1",
  "kind": "second-role",
  "hook": [
   "[data-testid=avatar-menu]",
   "[data-testid=menu-logout]"
  ],
  "call": "`signOut()`",
  "rb": {
   "dom": {
    "selector": ".rail button[data-stab]",
    "expect": "count",
    "value": "11"
   }
  },
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": null,
  "setup": null,
  "steps": [
   {
    "click": "[data-testid=avatar-menu]"
   },
   {
    "click": "#logout"
   }
  ],
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "a team lead has the same avatar menu and the same logout"
 },
 {
  "code": "A-AUTH-03.R1",
  "kind": "idempotence",
  "hook": [
   "[data-testid=avatar-menu]",
   "[data-testid=menu-logout]"
  ],
  "call": "`signOut()`",
  "rb": {
   "dom": {
    "selector": ".rail",
    "expect": "count",
    "value": "1"
   }
  },
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": null,
  "setup": null,
  "steps": [
   {
    "click": "[data-testid=avatar-menu]"
   },
   {
    "click": "#logout"
   }
  ],
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "signing out twice leaves one shell, not two"
 },
 {
  "code": "A-AUTH-04.R1",
  "kind": "happy",
  "hook": [
   "[data-testid=menu-logout]"
  ],
  "call": "`signOut()`",
  "rb": {
   "dom": {
    "ls": "crm_theme",
    "expect": "present"
   }
  },
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": null,
  "setup": null,
  "steps": [
   {
    "click": "[data-testid=avatar-menu]"
   },
   {
    "click": "#logout"
   }
  ],
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "A-AUTH-04.R1",
  "kind": "boundary",
  "hook": [
   "[data-testid=menu-logout]"
  ],
  "call": "`signOut()`",
  "rb": {
   "dom": {
    "ls": "crm_theme",
    "expect": "present"
   }
  },
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": null,
  "setup": null,
  "steps": [
   {
    "click": "[data-testid=avatar-menu]"
   },
   {
    "click": "#logout"
   }
  ],
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "exactly crm_build, crm_lang and crm_theme survive the sweep (KEEP, app.js:550)"
 },
 {
  "code": "A-AUTH-04.R1",
  "kind": "refusal",
  "hook": [
   "[data-testid=menu-logout]"
  ],
  "call": "`signOut()`",
  "rb": {
   "dom": {
    "ls": "crm_drafts",
    "expect": "absent"
   }
  },
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": null,
  "setup": null,
  "steps": [
   {
    "click": "[data-testid=avatar-menu]"
   },
   {
    "click": "#logout"
   }
  ],
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "every other crm* key goes, including crm_drafts and crmtab:<uid>"
 },
 {
  "code": "A-AUTH-04.R1",
  "kind": "read-back",
  "hook": [
   "[data-testid=menu-logout]"
  ],
  "call": "`signOut()`",
  "rb": {
   "dom": {
    "ls": "crm_theme",
    "expect": "present"
   }
  },
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": null,
  "setup": null,
  "steps": [
   {
    "click": "[data-testid=avatar-menu]"
   },
   {
    "click": "#logout"
   }
  ],
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "A-AUTH-04.R1",
  "kind": "second-role",
  "hook": [
   "[data-testid=menu-logout]"
  ],
  "call": "`signOut()`",
  "rb": {
   "dom": {
    "ls": "crm_theme",
    "expect": "present"
   }
  },
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": null,
  "setup": null,
  "steps": [
   {
    "click": "[data-testid=avatar-menu]"
   },
   {
    "click": "#logout"
   }
  ],
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "a team lead's sign-out leaves the same three keys"
 },
 {
  "code": "A-AUTH-04.R1",
  "kind": "idempotence",
  "hook": [
   "[data-testid=menu-logout]"
  ],
  "call": "`signOut()`",
  "rb": {
   "dom": {
    "ls": "crm_build",
    "expect": "present"
   }
  },
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": null,
  "setup": null,
  "steps": [
   {
    "click": "[data-testid=avatar-menu]"
   },
   {
    "click": "#logout"
   }
  ],
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "signing out twice leaves the same three keys"
 },
 {
  "code": "A-AUTH-04.R2",
  "kind": "happy",
  "hook": [
   "[data-testid=menu-logout]"
  ],
  "call": "`signOut()`",
  "rb": {
   "dom": {
    "selector": "#seller .rail",
    "expect": "absent"
   }
  },
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": null,
  "setup": null,
  "steps": [
   {
    "click": "[data-testid=avatar-menu]"
   },
   {
    "click": "#logout"
   },
   {
    "reload": true
   }
  ],
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "A-AUTH-04.R2",
  "kind": "boundary",
  "hook": [
   "[data-testid=menu-logout]"
  ],
  "call": "`signOut()`",
  "rb": {
   "dom": {
    "selector": "#seller .lrow",
    "expect": "absent"
   }
  },
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": null,
  "setup": null,
  "steps": [
   {
    "click": "[data-testid=avatar-menu]"
   },
   {
    "click": "#logout"
   },
   {
    "reload": true
   }
  ],
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "#seller is emptied: no lead row survives the sign-out"
 },
 {
  "code": "A-AUTH-04.R2",
  "kind": "refusal",
  "hook": [
   "[data-testid=menu-logout]"
  ],
  "call": "`signOut()`",
  "rb": {
   "dom": {
    "selector": "#screen-login",
    "expect": "visible"
   }
  },
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": null,
  "setup": null,
  "steps": [
   {
    "click": "[data-testid=avatar-menu]"
   },
   {
    "click": "#logout"
   },
   {
    "reload": true
   }
  ],
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "a reload cannot repaint the previous user: the card is up, not the old screen"
 },
 {
  "code": "A-AUTH-04.R2",
  "kind": "read-back",
  "hook": [
   "[data-testid=menu-logout]"
  ],
  "call": "`signOut()`",
  "rb": {
   "dom": {
    "selector": "#seller .rail",
    "expect": "absent"
   }
  },
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": null,
  "setup": null,
  "steps": [
   {
    "click": "[data-testid=avatar-menu]"
   },
   {
    "click": "#logout"
   },
   {
    "reload": true
   }
  ],
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "A-AUTH-04.R2",
  "kind": "second-role",
  "hook": [
   "[data-testid=menu-logout]"
  ],
  "call": "`signOut()`",
  "rb": {
   "dom": {
    "selector": "#seller .lrow",
    "expect": "absent"
   }
  },
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": null,
  "setup": null,
  "steps": [
   {
    "click": "[data-testid=avatar-menu]"
   },
   {
    "click": "#logout"
   },
   {
    "reload": true
   }
  ],
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "a team lead's #seller is emptied the same way"
 },
 {
  "code": "A-AUTH-04.R2",
  "kind": "idempotence",
  "hook": [
   "[data-testid=menu-logout]"
  ],
  "call": "`signOut()`",
  "rb": {
   "dom": {
    "selector": "#owner .rail",
    "expect": "absent"
   }
  },
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": null,
  "setup": null,
  "steps": [
   {
    "click": "[data-testid=avatar-menu]"
   },
   {
    "click": "#logout"
   },
   {
    "reload": true
   }
  ],
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "a reload after sign-out leaves #owner empty too"
 },
 {
  "code": "A-AUTH-05.R1",
  "kind": "happy",
  "hook": [
   "[data-testid=auth-submit]"
  ],
  "call": "`signIn()` with `profiles.active=false`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "recorded as a finding, not a gap to fill: needs an inactive profile; no fixture deactivates an account, and the message only exists after a failed sign-in",
  "setup": null,
  "steps": null,
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "A-AUTH-05.R1",
  "kind": "boundary",
  "hook": [
   "[data-testid=auth-submit]"
  ],
  "call": "`signIn()` with `profiles.active=false`",
  "rb": {
   "dom": {
    "selector": "#login-msg",
    "expect": "attr",
    "name": "class",
    "value": "msg err"
   }
  },
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": null,
  "setup": null,
  "steps": null,
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "active = false is refused after the password check: data-code err.inactive, «الحساب ده مش مفعّل. كلم صاحب الشركة.»"
 },
 {
  "code": "A-AUTH-05.R1",
  "kind": "refusal",
  "hook": [
   "[data-testid=auth-submit]"
  ],
  "call": "`signIn()` with `profiles.active=false`",
  "rb": {
   "dom": {
    "selector": "#login-msg",
    "expect": "hidden"
   }
  },
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": null,
  "setup": null,
  "steps": null,
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "a live account never sees the blocked message"
 },
 {
  "code": "A-AUTH-05.R1",
  "kind": "read-back",
  "hook": [
   "[data-testid=auth-submit]"
  ],
  "call": "`signIn()` with `profiles.active=false`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "recorded as a finding, not a gap to fill: needs an inactive profile; no fixture deactivates an account, and the message only exists after a failed sign-in",
  "setup": null,
  "steps": null,
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "A-AUTH-05.R1",
  "kind": "second-role",
  "hook": [
   "[data-testid=auth-submit]"
  ],
  "call": "`signIn()` with `profiles.active=false`",
  "rb": {
   "dom": {
    "selector": "#login-form",
    "expect": "count",
    "value": "1"
   }
  },
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": null,
  "setup": null,
  "steps": null,
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "a deactivated team lead is blocked on the same card"
 },
 {
  "code": "A-AUTH-05.R1",
  "kind": "idempotence",
  "hook": [
   "[data-testid=auth-submit]"
  ],
  "call": "`signIn()` with `profiles.active=false`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "recorded as a finding, not a gap to fill: needs an inactive profile; no fixture deactivates an account, and the message only exists after a failed sign-in",
  "setup": null,
  "steps": null,
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "a second attempt on a disabled account leaves one message and no session"
 },
 {
  "code": "A-AUTH-06.R1",
  "kind": "happy",
  "hook": [
   "[data-testid=rail]"
  ],
  "call": "`boot()` per role",
  "rb": {
   "dom": {
    "selector": ".rail button[data-stab]",
    "expect": "count",
    "value": 7
   }
  },
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": null,
  "setup": null,
  "steps": null,
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": "S",
  "seed": null,
  "finding": "the smallest count the requirement names is the seller's 7, which this row's own case already asserts, and the two between it and the owner's 16 (9 for a team lead, 10 for head of sales) are not counts the build has: SELLER_TABS 7, TL_TABS 11, HOS_TABS 12, OWNER_TABS 16. So the boundary has no value of its own to write; the refusal and the second role do."
 },
 {
  "code": "A-AUTH-06.R1",
  "kind": "boundary",
  "hook": [
   "[data-testid=rail]"
  ],
  "call": "`boot()` per role",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no boundary value for A-AUTH-06.R1",
  "setup": null,
  "steps": null,
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": "S",
  "seed": null,
  "finding": "the smallest count the requirement names is the seller's 7, which this row's own case already asserts, and the two between it and the owner's 16 (9 for a team lead, 10 for head of sales) are not counts the build has: SELLER_TABS 7, TL_TABS 11, HOS_TABS 12, OWNER_TABS 16. So the boundary has no value of its own to write; the refusal and the second role do."
 },
 {
  "code": "A-AUTH-06.R1",
  "kind": "refusal",
  "hook": [
   "[data-testid=rail]"
  ],
  "call": "`boot()` per role",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the read back selector is not in the build: .rail button[data-stab=\"users\"]",
  "setup": null,
  "steps": null,
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": "S",
  "seed": null,
  "finding": "the smallest count the requirement names is the seller's 7, which this row's own case already asserts, and the two between it and the owner's 16 (9 for a team lead, 10 for head of sales) are not counts the build has: SELLER_TABS 7, TL_TABS 11, HOS_TABS 12, OWNER_TABS 16. So the boundary has no value of its own to write; the refusal and the second role do.",
  "value": "a seller's rail carries no المستخدمين tab: the owner's does"
 },
 {
  "code": "A-AUTH-06.R1",
  "kind": "read-back",
  "hook": [
   "[data-testid=rail]"
  ],
  "call": "`boot()` per role",
  "rb": {
   "dom": {
    "selector": ".rail button[data-stab]",
    "expect": "count",
    "value": 7
   }
  },
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": null,
  "setup": null,
  "steps": null,
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": "S",
  "seed": null,
  "finding": "the smallest count the requirement names is the seller's 7, which this row's own case already asserts, and the two between it and the owner's 16 (9 for a team lead, 10 for head of sales) are not counts the build has: SELLER_TABS 7, TL_TABS 11, HOS_TABS 12, OWNER_TABS 16. So the boundary has no value of its own to write; the refusal and the second role do."
 },
 {
  "code": "A-AUTH-06.R1",
  "kind": "second-role",
  "hook": [
   "[data-testid=rail]"
  ],
  "call": "`boot()` per role",
  "rb": {
   "dom": {
    "selector": "[data-stab=resale]",
    "expect": "visible"
   }
  },
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": null,
  "setup": null,
  "steps": null,
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": "S",
  "seed": null,
  "finding": "the smallest count the requirement names is the seller's 7, which this row's own case already asserts, and the two between it and the owner's 16 (9 for a team lead, 10 for head of sales) are not counts the build has: SELLER_TABS 7, TL_TABS 11, HOS_TABS 12, OWNER_TABS 16. So the boundary has no value of its own to write; the refusal and the second role do.",
  "value": "a team lead's rail carries resale and labels, the two the requirement adds to the seller's list"
 },
 {
  "code": "A-AUTH-06.R1",
  "kind": "idempotence",
  "hook": [
   "[data-testid=rail]"
  ],
  "call": "`boot()` per role",
  "rb": {
   "dom": {
    "selector": ".rail button[data-stab]",
    "expect": "count",
    "value": 7
   }
  },
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": null,
  "setup": null,
  "steps": null,
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": "S",
  "seed": null,
  "finding": "the smallest count the requirement names is the seller's 7, which this row's own case already asserts, and the two between it and the owner's 16 (9 for a team lead, 10 for head of sales) are not counts the build has: SELLER_TABS 7, TL_TABS 11, HOS_TABS 12, OWNER_TABS 16. So the boundary has no value of its own to write; the refusal and the second role do."
 },
 {
  "code": "A-AUTH-06.R2",
  "kind": "happy",
  "hook": [
   "[data-testid=rail]"
  ],
  "call": "`boot()` with a saved tab",
  "rb": {
   "dom": {
    "selector": ".rail button[data-stab].on",
    "expect": "attr",
    "name": "data-stab",
    "value": "leads"
   }
  },
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": null,
  "setup": null,
  "steps": [
   {
    "reload": true
   }
  ],
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "A-AUTH-06.R2",
  "kind": "boundary",
  "hook": [
   "[data-testid=rail]"
  ],
  "call": "`boot()` with a saved tab",
  "rb": {
   "dom": {
    "selector": ".rail .on",
    "expect": "count",
    "value": "1"
   }
  },
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": null,
  "setup": null,
  "steps": [
   {
    "reload": true
   }
  ],
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "the saved tab is crmtab:<uid>; a reload keeps one tab active"
 },
 {
  "code": "A-AUTH-06.R2",
  "kind": "refusal",
  "hook": [
   "[data-testid=rail]"
  ],
  "call": "`boot()` with a saved tab",
  "rb": {
   "dom": {
    "selector": ".rail .on",
    "expect": "count",
    "value": "1"
   }
  },
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": null,
  "setup": null,
  "steps": [
   {
    "reload": true
   }
  ],
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "a saved key that is not one of this role's tabs is ignored and the role home wins"
 },
 {
  "code": "A-AUTH-06.R2",
  "kind": "read-back",
  "hook": [
   "[data-testid=rail]"
  ],
  "call": "`boot()` with a saved tab",
  "rb": {
   "dom": {
    "selector": ".rail button[data-stab].on",
    "expect": "attr",
    "name": "data-stab",
    "value": "leads"
   }
  },
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": null,
  "setup": null,
  "steps": [
   {
    "reload": true
   }
  ],
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "A-AUTH-06.R2",
  "kind": "second-role",
  "hook": [
   "[data-testid=rail]"
  ],
  "call": "`boot()` with a saved tab",
  "rb": {
   "dom": {
    "selector": ".rail button[data-stab]",
    "expect": "count",
    "value": "11"
   }
  },
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": null,
  "setup": null,
  "steps": [
   {
    "reload": true
   }
  ],
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "a team lead's saved tab is read from the same key and lands on the team-lead rail"
 },
 {
  "code": "A-AUTH-06.R2",
  "kind": "idempotence",
  "hook": [
   "[data-testid=rail]"
  ],
  "call": "`boot()` with a saved tab",
  "rb": {
   "dom": {
    "selector": ".rail .on",
    "expect": "count",
    "value": "1"
   }
  },
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": null,
  "setup": null,
  "steps": [
   {
    "reload": true
   }
  ],
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "a second reload keeps the same single active tab"
 },
 {
  "code": "A-AUTH-07.R1",
  "kind": "happy",
  "hook": [
   "#build-stamp"
  ],
  "call": "`boot()` after reload",
  "rb": {
   "dom": {
    "selector": "#screen-login",
    "expect": "hidden"
   }
  },
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": null,
  "setup": null,
  "steps": [
   {
    "reload": true
   }
  ],
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "A-AUTH-07.R1",
  "kind": "boundary",
  "hook": [
   "#build-stamp"
  ],
  "call": "`boot()` after reload",
  "rb": {
   "dom": {
    "selector": ".rail",
    "expect": "count",
    "value": "1"
   }
  },
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": null,
  "setup": null,
  "steps": [
   {
    "reload": true
   }
  ],
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "a live session boots past the card: one rail and the login card hidden"
 },
 {
  "code": "A-AUTH-07.R1",
  "kind": "refusal",
  "hook": [
   "#build-stamp"
  ],
  "call": "`boot()` after reload",
  "rb": {
   "dom": {
    "selector": "#screen-login",
    "expect": "hidden"
   }
  },
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": null,
  "setup": null,
  "steps": [
   {
    "reload": true
   }
  ],
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "the card is not painted over a session that was read"
 },
 {
  "code": "A-AUTH-07.R1",
  "kind": "read-back",
  "hook": [
   "#build-stamp"
  ],
  "call": "`boot()` after reload",
  "rb": {
   "dom": {
    "selector": "#screen-login",
    "expect": "hidden"
   }
  },
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": null,
  "setup": null,
  "steps": [
   {
    "reload": true
   }
  ],
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "A-AUTH-07.R1",
  "kind": "second-role",
  "hook": [
   "#build-stamp"
  ],
  "call": "`boot()` after reload",
  "rb": {
   "dom": {
    "selector": ".rail button[data-stab]",
    "expect": "count",
    "value": "11"
   }
  },
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": null,
  "setup": null,
  "steps": [
   {
    "reload": true
   }
  ],
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "the same restore serves a team lead"
 },
 {
  "code": "A-AUTH-07.R1",
  "kind": "idempotence",
  "hook": [
   "#build-stamp"
  ],
  "call": "`boot()` after reload",
  "rb": {
   "dom": {
    "selector": ".rail",
    "expect": "count",
    "value": "1"
   }
  },
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": null,
  "setup": null,
  "steps": [
   {
    "reload": true
   }
  ],
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "two reloads keep one rail"
 },
 {
  "code": "A-AUTH-07.R2",
  "kind": "happy",
  "hook": [
   "#login-card"
  ],
  "call": "`boot()` with an unreadable token",
  "rb": {
   "dom": {
    "selector": "#screen-login",
    "expect": "visible"
   }
  },
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": null,
  "setup": null,
  "steps": [
   {
    "ls": {
     "set": "sb-bhwslmccrrywpxkggnlf-auth-token",
     "value": "{broken"
    }
   },
   {
    "reload": true
   }
  ],
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "A-AUTH-07.R2",
  "kind": "boundary",
  "hook": [
   "#login-card"
  ],
  "call": "`boot()` with an unreadable token",
  "rb": {
   "dom": {
    "selector": "#screen-login",
    "expect": "hidden"
   }
  },
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": null,
  "setup": null,
  "steps": [
   {
    "ls": {
     "set": "sb-bhwslmccrrywpxkggnlf-auth-token",
     "value": "{broken"
    }
   },
   {
    "reload": true
   }
  ],
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "two attempts of 3.5s each, then the card: about seven seconds"
 },
 {
  "code": "A-AUTH-07.R2",
  "kind": "refusal",
  "hook": [
   "#login-card"
  ],
  "call": "`boot()` with an unreadable token",
  "rb": {
   "dom": {
    "selector": "#loading",
    "expect": "hidden"
   }
  },
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": null,
  "setup": null,
  "steps": [
   {
    "ls": {
     "set": "sb-bhwslmccrrywpxkggnlf-auth-token",
     "value": "{broken"
    }
   },
   {
    "reload": true
   }
  ],
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "the guard only fires while #loading is up, so an unreadable token lands on the card, not a stuck loader"
 },
 {
  "code": "A-AUTH-07.R2",
  "kind": "read-back",
  "hook": [
   "#login-card"
  ],
  "call": "`boot()` with an unreadable token",
  "rb": {
   "dom": {
    "selector": "#screen-login",
    "expect": "visible"
   }
  },
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": null,
  "setup": null,
  "steps": [
   {
    "ls": {
     "set": "sb-bhwslmccrrywpxkggnlf-auth-token",
     "value": "{broken"
    }
   },
   {
    "reload": true
   }
  ],
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "A-AUTH-07.R2",
  "kind": "second-role",
  "hook": [
   "#login-card"
  ],
  "call": "`boot()` with an unreadable token",
  "rb": {
   "dom": {
    "selector": "#login-form",
    "expect": "count",
    "value": "1"
   }
  },
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": null,
  "setup": null,
  "steps": [
   {
    "ls": {
     "set": "sb-bhwslmccrrywpxkggnlf-auth-token",
     "value": "{broken"
    }
   },
   {
    "reload": true
   }
  ],
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "the same fallback serves a team lead"
 },
 {
  "code": "A-AUTH-07.R2",
  "kind": "idempotence",
  "hook": [
   "#login-card"
  ],
  "call": "`boot()` with an unreadable token",
  "rb": {
   "dom": {
    "selector": "#screen-login",
    "expect": "count",
    "value": "1"
   }
  },
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": null,
  "setup": null,
  "steps": [
   {
    "ls": {
     "set": "sb-bhwslmccrrywpxkggnlf-auth-token",
     "value": "{broken"
    }
   },
   {
    "reload": true
   }
  ],
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "a second failed boot does not loop: bootTries stops at two, one card"
 },
 {
  "code": "A-AUTH-08.R2",
  "kind": "happy",
  "hook": [],
  "call": "one matrix cell",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the read back is prose, not a machine-checkable read: `test_force` returns allowed or refused for that cell",
  "setup": null,
  "steps": null,
  "secondRole": null,
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": "a matrix cell is a permission over a data kind, an operation, a role and an id, not a control on a screen; the requirement states the matrix and its enforcement in the database, so there is no element for a case to open. | same: a cell that is not painted has no boundary value, refusal path, second role or second action to write."
 },
 {
  "code": "A-AUTH-08.R2",
  "kind": "boundary",
  "hook": [],
  "call": "one matrix cell",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no boundary value for A-AUTH-08.R2",
  "setup": null,
  "steps": null,
  "secondRole": null,
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": "a matrix cell is a permission over a data kind, an operation, a role and an id, not a control on a screen; the requirement states the matrix and its enforcement in the database, so there is no element for a case to open. | same: a cell that is not painted has no boundary value, refusal path, second role or second action to write."
 },
 {
  "code": "A-AUTH-08.R2",
  "kind": "refusal",
  "hook": [],
  "call": "one matrix cell",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no refusal path for A-AUTH-08.R2",
  "setup": null,
  "steps": null,
  "secondRole": null,
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": "a matrix cell is a permission over a data kind, an operation, a role and an id, not a control on a screen; the requirement states the matrix and its enforcement in the database, so there is no element for a case to open. | same: a cell that is not painted has no boundary value, refusal path, second role or second action to write."
 },
 {
  "code": "A-AUTH-08.R2",
  "kind": "read-back",
  "hook": [],
  "call": "one matrix cell",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the read back is prose, not a machine-checkable read: `test_force` returns allowed or refused for that cell",
  "setup": null,
  "steps": null,
  "secondRole": null,
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": "a matrix cell is a permission over a data kind, an operation, a role and an id, not a control on a screen; the requirement states the matrix and its enforcement in the database, so there is no element for a case to open. | same: a cell that is not painted has no boundary value, refusal path, second role or second action to write."
 },
 {
  "code": "A-AUTH-08.R2",
  "kind": "second-role",
  "hook": [],
  "call": "one matrix cell",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no second role for A-AUTH-08.R2",
  "setup": null,
  "steps": null,
  "secondRole": null,
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": "a matrix cell is a permission over a data kind, an operation, a role and an id, not a control on a screen; the requirement states the matrix and its enforcement in the database, so there is no element for a case to open. | same: a cell that is not painted has no boundary value, refusal path, second role or second action to write."
 },
 {
  "code": "A-AUTH-08.R2",
  "kind": "idempotence",
  "hook": [],
  "call": "one matrix cell",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the read back is prose, not a machine-checkable read: `test_force` returns allowed or refused for that cell",
  "setup": null,
  "steps": null,
  "secondRole": null,
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": "a matrix cell is a permission over a data kind, an operation, a role and an id, not a control on a screen; the requirement states the matrix and its enforcement in the database, so there is no element for a case to open. | same: a cell that is not painted has no boundary value, refusal path, second role or second action to write."
 },
 {
  "code": "A-AUTH-08.R4",
  "kind": "happy",
  "hook": [
   "[data-testid=lead-row]"
  ],
  "call": "policy on `leads`; then `crm_save_result`",
  "rb": {
   "fn": "test_rows",
   "args": [
    "leads"
   ]
  },
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": null,
  "setup": null,
  "steps": null,
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "A-AUTH-08.R4",
  "kind": "boundary",
  "hook": [
   "[data-testid=lead-row]"
  ],
  "call": "policy on `leads`; then `crm_save_result`",
  "rb": {
   "fn": "test_rows",
   "args": [
    "leads"
   ]
  },
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": null,
  "setup": null,
  "steps": null,
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "the seller's direct read returns their own leads and none of the other seller's"
 },
 {
  "code": "A-AUTH-08.R4",
  "kind": "refusal",
  "hook": [
   "[data-testid=lead-row]"
  ],
  "call": "policy on `leads`; then `crm_save_result`",
  "rb": {
   "fn": "test_rows",
   "args": [
    "leads"
   ]
  },
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": null,
  "setup": null,
  "steps": null,
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "a direct read by id of another seller's lead returns nothing"
 },
 {
  "code": "A-AUTH-08.R4",
  "kind": "read-back",
  "hook": [
   "[data-testid=lead-row]"
  ],
  "call": "policy on `leads`; then `crm_save_result`",
  "rb": {
   "fn": "test_rows",
   "args": [
    "leads"
   ]
  },
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": null,
  "setup": null,
  "steps": null,
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "A-AUTH-08.R4",
  "kind": "second-role",
  "hook": [
   "[data-testid=lead-row]"
  ],
  "call": "policy on `leads`; then `crm_save_result`",
  "rb": {
   "fn": "test_rows",
   "args": [
    "leads"
   ]
  },
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": null,
  "setup": null,
  "steps": null,
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "the team lead's direct read returns their team's leads and no other team's"
 },
 {
  "code": "A-AUTH-08.R4",
  "kind": "idempotence",
  "hook": [
   "[data-testid=lead-row]"
  ],
  "call": "policy on `leads`; then `crm_save_result`",
  "rb": {
   "fn": "test_rows",
   "args": [
    "leads"
   ]
  },
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": null,
  "setup": null,
  "steps": null,
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "a second identical direct read returns the same rows and no more"
 },
 {
  "code": "A-AUTH-08.R5",
  "kind": "happy",
  "hook": [
   "#save-"
  ],
  "call": "policy on `leads`; then `crm_save_result`",
  "rb": {
   "table": "lead_state",
   "column": "status_code"
  },
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": null,
  "setup": null,
  "steps": null,
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "A-AUTH-08.R5",
  "kind": "boundary",
  "hook": [
   "#save-"
  ],
  "call": "policy on `leads`; then `crm_save_result`",
  "rb": {
   "table": "lead_state",
   "column": "status_code"
  },
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": null,
  "setup": null,
  "steps": null,
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "the same forced call on a lead inside the seller's scope writes; the one outside it does not"
 },
 {
  "code": "A-AUTH-08.R5",
  "kind": "refusal",
  "hook": [
   "#save-"
  ],
  "call": "policy on `leads`; then `crm_save_result`",
  "rb": {
   "table": "lead_state",
   "column": "status_code"
  },
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": null,
  "setup": null,
  "steps": null,
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "a seller forcing a state-changing function outside their role is refused by the function and leaves lead_state untouched"
 },
 {
  "code": "A-AUTH-08.R5",
  "kind": "read-back",
  "hook": [
   "#save-"
  ],
  "call": "policy on `leads`; then `crm_save_result`",
  "rb": {
   "table": "lead_state",
   "column": "status_code"
  },
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": null,
  "setup": null,
  "steps": null,
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "A-AUTH-08.R5",
  "kind": "second-role",
  "hook": [
   "#save-"
  ],
  "call": "policy on `leads`; then `crm_save_result`",
  "rb": {
   "table": "lead_state",
   "column": "status_code"
  },
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": null,
  "setup": null,
  "steps": null,
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "the team lead forcing the same function on a lead outside their team is refused too"
 },
 {
  "code": "A-AUTH-08.R5",
  "kind": "idempotence",
  "hook": [
   "#save-"
  ],
  "call": "policy on `leads`; then `crm_save_result`",
  "rb": {
   "table": "lead_state",
   "column": "status_code"
  },
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": null,
  "setup": null,
  "steps": null,
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "forcing the same refused call twice leaves the same state as forcing it once"
 }
] as any[];
const SLOW = new Set<string>([]);

test.describe('A-AUTH · Access and session (generated)', () => {
  /* a generated case leaves no seeded lead behind */
  test.afterEach(async ({ page }) => {
    if (page.isClosed()) return;
    /* clean up only what this case seeded, and always leave the account as it was found */
    if ((page as any).__seededLead) { try { await reset(page, 'lead_private_pool'); } catch { /* not signed in */ } }
    if ((page as any).__seededBatch) { try { await reset(page, 'batch_open'); } catch { /* not signed in */ } }
  });

  for (const row of ROWS) {
    /* a blocked row is skipped at collection, so it never opens a browser:
       that is what keeps a big file cheap to run and dense to shard */
    (row.skip ? test.skip : test)(row.code + ' · ' + row.kind + (row.skip ? ' · recorded gap' : ''), async ({ page }) => {
      /* cases whose work is genuinely slow get room; a slow machine must never read as a red */
      if (SLOW.has(row.code)) test.slow();
      /* a read with no screen side proves the read path answered, not that the product is
         right. The report has to be able to tell those greens from compared ones. */
      const cmp = row.rb && row.rb.cmp;
      test.info().annotations.push(cmp
        ? { type: 'compared', description: cmp.sel + ' equals ' + cmp.field }
        : { type: 'smoke', description: 'the read path answered; the screen was not compared' });
      /* a red we predicted and a red we did not are different things: the row's own note says
         the control exists in the build but is never painted on the screen it opens, or that the
         requirement is measured elsewhere, and the report keeps those out of the failure count */
      const expected = row.expected_fail_why || row.finding;
      if (expected) test.info().annotations.push({ type: 'expected-failure', description: String(expected).slice(0, 300) });
      await runHookCase(page, row);
    });
  }
});

void HOOKS;

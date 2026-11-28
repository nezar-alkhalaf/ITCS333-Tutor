/* More scenarios for the mock final (js/exam-final.js). Same rules: 1 point per required line, the model gets full marks,
   an empty answer and the starter get 0 (FINAL.selfTest).
     Q1  forms + checkbox arrays: cameras, burger order, salary with extras, DVD shop (13 marks)
     Q2  PDO: restaurants (stars), students at risk, tours by season, restock with exec (10 marks)
     Q3  state: preferences cookie, cart in the session, 6-hour cookie, orders in the session (10 marks)
   In the cookie and session scenarios the starter has the PHP block ABOVE the form (headers go before any output). */
(() => {
  const { R, C, code, strs, tx, all, rows, clean } = FINAL.H;
  const fmt = n => n.toFixed(3);
  const enc = s => encodeURIComponent(s).replace(/%20/g, '+');
  const post = body => ({ method: 'POST', body });

  /* ================= Q1: a form with a checkbox array ================= */
  function formScenario(c) {
    const split = it => it.split('#'), nameOf = it => split(it)[0], base = c.base || 0, hasExtra = !!c.unit;
    const pickItems = idx => idx.map(i => c.items[i]);
    const sums = list => ({ price: list.reduce((a, it) => a + parseFloat(split(it)[1]), 0), extra: hasExtra ? list.reduce((a, it) => a + parseFloat(split(it)[2]), 0) : 0 });
    const A = [0, 2], B = [1], sa = sums(pickItems(A)), sb = sums(pickItems(B));
    const totalOf = (s, withBase) => c.totalLabel + ': ' + fmt((withBase ? base : 0) + s.price) + ' BD' + (hasExtra ? ', ' + s.extra + ' ' + c.unit : '');
    const noneText = base ? c.totalLabel + ': ' + fmt(base) + ' BD' : 'No ' + c.noun + ' selected';
    const form = c.items.map(it => `  <label><input type="checkbox" name="item[]" value="${it}"> ${nameOf(it)} (${split(it)[1]} BD)</label><br>`).join('\n') + `\n  <button type="submit" name="order">Order</button>`;
    const formHtml = `<form method="post">\n${form}\n</form>`;
    const pattern = hasExtra ? 'name#price#' + c.extraName : 'name#amount';
    return {
      key: c.key, title: c.title,
      spec: () => `**Q1 · Forms and arrays** (13 marks)

The form in the starter lists ${c.items.length} ${c.nounPl}. The **value** of each checkbox packs the facts of one ${c.noun} with the symbol ${C('#')}: ${C(pattern)}.${base ? ' The base salary ' + C('$base = ' + base) + ' is given.' : ''}

When the form is posted (checkboxes named ${C('item[]')}, button named ${C('order')}):

1. If **at least one** ${c.noun} is ticked, print ${C('<ul id="chosen">')} with one ${C('<li>')} for each ticked ${c.noun}: its name, in the order of the form.
2. Then print ${C('<p id="total">' + totalOf(sa, true) + '</p>')}: ${base ? 'the base plus the **sum of the amounts**' : 'the **sum of the prices**'} with 3 decimals${hasExtra ? ', and the **sum of the ' + c.extraWord + '**' : ''}.
3. If **nothing** is ticked, print ${C('<p id="total">' + noneText + '</p>')}${base ? ' (no list)' : ' and no list'}.`,
      starter: () => ({ php: base ? `${formHtml}\n<?php\n$base = ${base};\n\n?>` : `${formHtml}\n<?php\n\n?>` }),
      model: () => ({ php: base ? `${formHtml}
<?php
$base = ${base};
$total = $base;
if (isset($_POST["item"])) {
  echo '<ul id="chosen">';
  foreach ($_POST["item"] as $value) {
    $parts = explode("#", $value);
    echo "<li>" . $parts[0] . "</li>";
    $total += $parts[1];
  }
  echo "</ul>";
}
if (isset($_POST["order"])) {
  echo '<p id="total">${c.totalLabel}: ' . number_format($total, 3) . ' BD</p>';
}
?>` : `${formHtml}
<?php
if (isset($_POST["item"])) {
  $price = 0;
  $extra = 0;
  echo '<ul id="chosen">';
  foreach ($_POST["item"] as $value) {
    $parts = explode("#", $value);
    echo "<li>" . $parts[0] . "</li>";
    $price += $parts[1];
    $extra += $parts[2];
  }
  echo "</ul>";
  echo '<p id="total">Total: ' . number_format($price, 3) . ' BD, ' . $extra . ' ${c.unit}</p>';
} elseif (isset($_POST["order"])) {
  echo '<p id="total">${noneText}</p>';
}
?>` }),
      requests: [{}, post(A.map(i => 'item[]=' + enc(c.items[i])).join('&') + '&order='), post('order='), post('item[]=' + enc(c.items[B[0]]) + '&order=')],
      checks: () => {
        const names = idx => pickItems(idx).map(nameOf), totalTxt = r => tx(r, '#total');
        return [
          { d: R`Uses ${C('isset')} and ${C('$_POST')} (or ${C('extract')})`, pts: 1, t: (rs, src) => /isset\s*\(/.test(code(src)) && /\$_POST|extract\s*\(/.test(code(src)) },
          { d: R`Loops over the ticked values with ${C('foreach')}`, pts: 1, t: (rs, src) => /foreach\s*\(/.test(code(src)) },
          { d: R`Splits each value with ${C('explode("#", …)')}`, pts: 1, t: (rs, src) => /explode\s*\(/.test(code(src)) && strs(src).indexOf('#') > -1 },
          { d: base ? R`The total starts from ${C('$base')} before the loop` : 'The totals start at 0 before the loop', pts: 1, t: (rs, src) => base ? /\$\w+\s*=\s*\$base\s*;[\s\S]*foreach/.test(code(src)) : /\$\w+\s*=\s*0\s*;[\s\S]*foreach/.test(code(src)) },
          { d: R`${C('<ul id="chosen">')} lists exactly the ticked names: ${names(A).join(', ')}`, pts: 2, t: rs => all(rs[1], '#chosen li').join('|') === names(A).join('|') },
          { d: R`The price total has 3 decimals: ${C(fmt((base) + sa.price) + ' BD')}`, pts: 2, t: rs => (totalTxt(rs[1]) || '').indexOf(c.totalLabel + ': ' + fmt(base + sa.price) + ' BD') === 0 },
          hasExtra ? { d: R`The ${c.extraWord} total: ${C(sa.extra + ' ' + c.unit)}`, pts: 1, t: rs => (totalTxt(rs[1]) || '') === totalOf(sa, true) }
            : { d: 'A plain visit shows the form but no total', pts: 1, t: rs => !rs[0].doc.querySelector('#total') && !!rs[1].doc.querySelector('#total') },
          { d: R`Nothing ticked: ${C(noneText)}`, pts: 1, t: rs => totalTxt(rs[2]) === noneText },
          { d: 'Nothing ticked: no list is printed', pts: 1, t: rs => all(rs[2], '#chosen li').length === 0 && !!rs[1].doc.querySelector('#total') },
          { d: `Only one ${c.noun} ticked works: ${nameOf(c.items[B[0]])}`, pts: 1, t: rs => all(rs[3], '#chosen li').join('|') === names(B).join('|') && (totalTxt(rs[3]) || '').indexOf(c.totalLabel + ': ' + fmt(base + sb.price) + ' BD') === 0 },
          { d: 'No PHP warnings or errors, and the form is still there', pts: 1, t: rs => clean(rs) && !!rs[1].doc.querySelector('#total') && !!rs[1].doc.querySelector('form') }
        ];
      }
    };
  }
  FINAL.addScenarios('q1', [
    formScenario({ key: 'cameras', title: 'Camera shop', noun: 'camera', nounPl: 'cameras', totalLabel: 'Total', unit: 'MP', extraName: 'megapixels', extraWord: 'megapixels', items: ['Canon X1#120.500#24', 'Nikon Z3#210.250#33', 'Sony A7#185.000#26', 'Fuji Q2#98.750#20'] }),
    formScenario({ key: 'burgers', title: 'Burger order', noun: 'burger', nounPl: 'burgers', totalLabel: 'Total', unit: 'kcal', extraName: 'calories', extraWord: 'calories', items: ['Classic#1.600#520', 'Cheese#1.900#610', 'Spicy#2.100#580', 'Veggie#1.750#430'] }),
    formScenario({ key: 'salary', title: 'Salary with extras', noun: 'extra', nounPl: 'extras', totalLabel: 'Salary', base: 450, items: ['Transport#40.000', 'Housing#120.000', 'Phone#15.500', 'Bonus#60.250'] }),
    formScenario({ key: 'dvds', title: 'DVD shop', noun: 'DVD', nounPl: 'DVDs', totalLabel: 'Total', unit: 'min', extraName: 'minutes', extraWord: 'minutes', items: ['Inception#1.250#148', 'Up#0.900#96', 'Heat#1.100#170', 'Coco#0.950#105'] })
  ]);

  /* ================= Q2: PDO ================= */
  FINAL.DB.sql += `
CREATE TABLE restaurants (id INTEGER PRIMARY KEY, name VARCHAR(40), cuisine VARCHAR(20), rating INT);
INSERT INTO restaurants (name, cuisine, rating) VALUES ('Bab Al Bahrain', 'Bahraini', 5), ('Pasta House', 'Italian', 3), ('Spice Route', 'Indian', 4), ('Dar Cafe', 'Bahraini', 4), ('Napoli', 'Italian', 5), ('Curry Leaf', 'Indian', 2);
CREATE TABLE tours (id INTEGER PRIMARY KEY, name VARCHAR(40), season VARCHAR(10), price DECIMAL(6,3), seats INT);
INSERT INTO tours (name, season, price, seats) VALUES ('Desert Camp', 'winter', 35.000, 12), ('Pearl Trail', 'winter', 22.500, 0), ('Beach Day', 'summer', 18.000, 30), ('Fort Visit', 'winter', 9.750, 25), ('Night Dive', 'summer', 48.000, 6);`;
  const connect = { d: R`Connects with ${C('new PDO("mysql:host=localhost;dbname=uob", "root", "")')}`, pts: 1, t: (rs, src) => /new\s+PDO\s*\(\s*["']mysql:host=localhost;\s*dbname=uob(;[^"']*)?["']\s*,\s*["']root["']\s*,\s*(["']{2})\s*\)/.test(src) };
  const errmode = { d: R`Sets ${C('PDO::ATTR_ERRMODE')} to ${C('PDO::ERRMODE_EXCEPTION')}`, pts: 1, t: (rs, src) => /setAttribute\s*\(\s*PDO::ATTR_ERRMODE\s*,\s*PDO::ERRMODE_EXCEPTION\s*\)/.test(code(src)) };
  const trycatch = { d: R`A ${C('try')} block with ${C('catch (PDOException $e)')} that prints the message`, pts: 1, t: (rs, src) => /\btry\s*\{/.test(code(src)) && /catch\s*\(\s*PDOException\s+\$(\w+)\s*\)\s*\{[\s\S]*?\$\1\s*->\s*getMessage\s*\(\s*\)/.test(src) };
  const PDO_HEAD = `try {
    $db = new PDO("mysql:host=localhost;dbname=uob", "root", "");
    $db->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);`;
  const classes = (r, sel) => r ? [...r.doc.querySelectorAll(sel + ' tr')].filter(tr => tr.querySelector('td')).map(tr => tr.className.trim()) : [];

  const restaurants = {
    key: 'restaurants', title: 'Restaurants with stars',
    spec: () => `**Q2 · PDO and tables** (10 marks)

The page has a form ${C('<form method="post">')} with a drop-down named ${C('cuisine')} (Bahraini, Italian, Indian). Complete the PHP so that, **when the form is posted**, it lists the restaurants of that cuisine from the table ${C('restaurants')} (columns: id, name, cuisine, rating):

1. Connect with PDO to ${C('uob')} on ${C('localhost')} (user ${C('root')}, empty password) inside a ${C('try')} block with ${C('catch (PDOException $e)')}.
2. Prepare a SELECT with the **named placeholder** ${C(':cuisine')}, best rating first. Bind ${C('$_POST["cuisine"]')} with **bindParam**, then **execute**.
3. Print ${C('<table id="restaurants">')} with one row per restaurant and three cells: the name, the cuisine, and the rating as stars (${C('★')} repeated "rating" times, built with a ${C('for')} loop).
4. The row gets the class ${C('top')} when the rating is **4 or more**.
5. If no restaurant is found print ${C('<p id="none">No restaurants</p>')} (and no table).`,
    starter: () => ({ php: `<?php\nif (isset($_POST["cuisine"])) {\n\n}\n?>\n<form method="post">\n  Cuisine: <select name="cuisine">\n    <option>Bahraini</option><option>Italian</option><option>Indian</option>\n  </select>\n  <button type="submit">Show</button>\n</form>` }),
    model: () => ({ php: `<?php
if (isset($_POST["cuisine"])) {
  ${PDO_HEAD}
    $stmt = $db->prepare("SELECT * FROM restaurants WHERE cuisine = :cuisine ORDER BY rating DESC");
    $stmt->bindParam(':cuisine', $_POST["cuisine"]);
    $stmt->execute();
    $found = false;
    while ($r = $stmt->fetch()) {
      if (!$found) {
        echo '<table id="restaurants" border="1">';
        $found = true;
      }
      $class = $r["rating"] >= 4 ? "top" : "";
      $stars = "";
      for ($i = 0; $i < $r["rating"]; $i++) {
        $stars .= "★";
      }
      echo '<tr class="' . $class . '"><td>' . $r["name"] . '</td><td>' . $r["cuisine"] . '</td><td>' . $stars . '</td></tr>';
    }
    if ($found) {
      echo "</table>";
    } else {
      echo '<p id="none">No restaurants</p>';
    }
  } catch (PDOException $e) {
    echo "Error: " . $e->getMessage();
  }
}
?>
<form method="post">
  Cuisine: <select name="cuisine">
    <option>Bahraini</option><option>Italian</option><option>Indian</option>
  </select>
  <button type="submit">Show</button>
</form>` }),
    requests: [{}, post('cuisine=Italian'), post('cuisine=Japanese'), post('cuisine=x%27+OR+%271%27%3D%271'), post('cuisine=Bahraini')],
    checks: () => [
      connect, trycatch,
      { d: R`Prepares the SELECT with the placeholder ${C(':cuisine')}`, pts: 1, t: (rs, src) => /->\s*prepare\s*\(/.test(code(src)) && /SELECT[\s\S]*FROM\s+restaurants[\s\S]*WHERE\s+cuisine\s*=\s*:cuisine/i.test(strs(src)) },
      { d: R`${C('bindParam(\':cuisine\', $_POST["cuisine"])')} then ${C('execute()')}`, pts: 1, t: (rs, src) => /bindParam\s*\(\s*['"]:cuisine['"]\s*,\s*\$_POST\s*\[\s*['"]cuisine['"]\s*\]/.test(src) && /->\s*execute\s*\(/.test(code(src)) },
      { d: R`Italian: the rows are Napoli, then Pasta House (best rating first)`, pts: 2, t: rs => JSON.stringify(rows(rs[1], '#restaurants').map(r => r[0] + '|' + r[1])) === JSON.stringify(['Napoli|Italian', 'Pasta House|Italian']) },
      { d: R`Stars made with a ${C('for')} loop: ★★★★★ and ★★★`, pts: 1, t: (rs, src) => /\bfor\s*\(/.test(code(src)) && JSON.stringify(rows(rs[1], '#restaurants').map(r => r[2])) === JSON.stringify(['★★★★★', '★★★']) },
      { d: R`The class ${C('top')} on the rows with rating **4 or more** (Italian: top and none; Bahraini: 5 and 4 are both top)`, pts: 1, t: rs => JSON.stringify(classes(rs[1], '#restaurants')) === JSON.stringify(['top', '']) && JSON.stringify(classes(rs[4], '#restaurants')) === JSON.stringify(['top', 'top']) },
      { d: R`Reads the rows with ${C('fetch')} in a loop`, pts: 1, t: (rs, src) => /->\s*fetch(All)?\s*\(/.test(code(src)) },
      { d: R`An unknown cuisine and an injection attempt show ${C('<p id="none">No restaurants</p>')} and no table`, pts: 1, t: rs => tx(rs[2], '#none') === 'No restaurants' && tx(rs[3], '#none') === 'No restaurants' && !rs[2].doc.querySelector('#restaurants') && !rs[3].doc.querySelector('#restaurants') }
    ]
  };

  const atrisk = {
    key: 'atrisk', title: 'Students at risk',
    spec: () => `**Q2 · PDO query and rows** (10 marks)

Students whose GPA is **below 3** are "at risk". Write the PHP that lists them (table ${C('students')}: id, name, major, gpa):

1. Connect with PDO to ${C('uob')} on ${C('localhost')} (user ${C('root')}, empty password) and make errors throw exceptions. Put the code in ${C('try')} / ${C('catch (PDOException $e)')}.
2. Run a SELECT with ${C('query()')} for the students with a gpa below 3, lowest gpa first.
3. Print ${C('<table id="risk">')} with a row per student: the name, the major and the gpa with **2 decimals**.
4. The row gets the class ${C('danger')} when the gpa is **below 2.5**.
5. After the table print ${C('<p id="count">N students at risk</p>')}, counting with a counter in the loop.`,
    starter: () => ({ php: '<?php\n\n?>' }),
    model: () => ({ php: `<?php
${PDO_HEAD}
  $result = $db->query("SELECT * FROM students WHERE gpa < 3 ORDER BY gpa");
  echo '<table id="risk" border="1">';
  $count = 0;
  while ($row = $result->fetch()) {
    $class = $row["gpa"] < 2.5 ? "danger" : "";
    echo '<tr class="' . $class . '"><td>' . $row["name"] . '</td><td>' . $row["major"] . '</td><td>' . number_format($row["gpa"], 2) . '</td></tr>';
    $count++;
  }
  echo "</table>";
  echo '<p id="count">' . $count . ' students at risk</p>';
} catch (PDOException $e) {
  echo "Error: " . $e->getMessage();
}
?>` }),
    requests: [{}],
    checks: () => [
      connect, errmode, trycatch,
      { d: R`Runs the SELECT with ${C('query()')}: gpa below 3, ordered by gpa`, pts: 1, t: (rs, src) => /->\s*query\s*\(/.test(code(src)) && /FROM\s+students[\s\S]*WHERE[\s\S]*gpa\s*<\s*3[\s\S]*ORDER\s+BY\s+gpa/i.test(strs(src)) },
      { d: R`Reads the rows with ${C('fetch')} in a ${C('while')} loop`, pts: 1, t: (rs, src) => /while\s*\([^)]*->\s*fetch\s*\(/.test(code(src)) },
      { d: R`The rows are Hassan (IS, 2.10) and Noor (IS, 2.95), with 2 decimals`, pts: 2, t: rs => JSON.stringify(rows(rs[0], '#risk')) === JSON.stringify([['Hassan', 'IS', '2.10'], ['Noor', 'IS', '2.95']]) },
      { d: R`The class ${C('danger')} only on the row below 2.5 (Hassan)`, pts: 1, t: rs => JSON.stringify(classes(rs[0], '#risk')) === JSON.stringify(['danger', '']) },
      { d: R`${C('#count')} shows "2 students at risk"`, pts: 1, t: rs => tx(rs[0], '#count') === '2 students at risk' },
      { d: 'No PHP warnings or errors', pts: 1, t: rs => clean(rs) && !!rs[0].doc.querySelector('#risk') }
    ]
  };

  const tours = {
    key: 'tours', title: 'Tours by season',
    spec: () => `**Q2 · PDO with execute()** (10 marks)

The page has a form ${C('<form method="post">')} with a drop-down named ${C('season')} (winter, summer). When the form is posted, list the tours of that season from the table ${C('tours')} (columns: id, name, season, price, seats):

1. Connect with PDO to ${C('uob')} on ${C('localhost')} (user ${C('root')}, empty password) inside ${C('try')} / ${C('catch (PDOException $e)')}.
2. Prepare a SELECT with the named placeholder ${C(':season')}, most expensive first, and run it with ${C('execute()')} **passing an array** of values (no ${C('bindParam')}).
3. Print ${C('<table id="tours">')} with a row per tour: the name, the price as ${C('35.000 BD')} (3 decimals) and the seats.
4. The row gets the class ${C('full')} when there are **no seats** left.
5. Then print ${C('<p id="n">N tours</p>')} (N may be 0).`,
    starter: () => ({ php: `<?php\nif (isset($_POST["season"])) {\n\n}\n?>\n<form method="post">\n  Season: <select name="season"><option>winter</option><option>summer</option></select>\n  <button type="submit">Show</button>\n</form>` }),
    model: () => ({ php: `<?php
if (isset($_POST["season"])) {
  ${PDO_HEAD}
    $stmt = $db->prepare("SELECT * FROM tours WHERE season = :season ORDER BY price DESC");
    $stmt->execute([':season' => $_POST["season"]]);
    $n = 0;
    echo '<table id="tours" border="1">';
    while ($t = $stmt->fetch()) {
      $class = $t["seats"] == 0 ? "full" : "";
      echo '<tr class="' . $class . '"><td>' . $t["name"] . '</td><td>' . number_format($t["price"], 3) . ' BD</td><td>' . $t["seats"] . '</td></tr>';
      $n++;
    }
    echo "</table>";
    echo '<p id="n">' . $n . ' tours</p>';
  } catch (PDOException $e) {
    echo "Error: " . $e->getMessage();
  }
}
?>
<form method="post">
  Season: <select name="season"><option>winter</option><option>summer</option></select>
  <button type="submit">Show</button>
</form>` }),
    requests: [{}, post('season=winter'), post('season=summer'), post('season=x%27+OR+%271%27%3D%271')],
    checks: () => [
      connect, trycatch,
      { d: R`Prepares the SELECT with the placeholder ${C(':season')}`, pts: 1, t: (rs, src) => /->\s*prepare\s*\(/.test(code(src)) && /FROM\s+tours[\s\S]*WHERE\s+season\s*=\s*:season/i.test(strs(src)) },
      { d: R`Runs it with ${C('execute([\':season\' => …])')}`, pts: 1, t: (rs, src) => /->\s*execute\s*\(\s*(\[|array\s*\()/.test(code(src)) && /:season/.test(src) },
      { d: R`Winter: Desert Camp, Pearl Trail, Fort Visit (most expensive first) with their seats`, pts: 2, t: rs => JSON.stringify(rows(rs[1], '#tours').map(r => r[0] + '|' + r[2])) === JSON.stringify(['Desert Camp|12', 'Pearl Trail|0', 'Fort Visit|25']) },
      { d: R`The price has 3 decimals and ${C('BD')}: ${C('35.000 BD')}`, pts: 1, t: rs => JSON.stringify(rows(rs[1], '#tours').map(r => r[1])) === JSON.stringify(['35.000 BD', '22.500 BD', '9.750 BD']) },
      { d: R`The class ${C('full')} only on a tour with **0** seats (winter: Pearl Trail; summer: none, Night Dive still has 6 seats)`, pts: 1, t: rs => JSON.stringify(classes(rs[1], '#tours')) === JSON.stringify(['', 'full', '']) && JSON.stringify(classes(rs[2], '#tours')) === JSON.stringify(['', '']) },
      { d: R`${C('#n')} shows "3 tours" for winter and "2 tours" for summer`, pts: 1, t: rs => tx(rs[1], '#n') === '3 tours' && tx(rs[2], '#n') === '2 tours' },
      { d: R`An injection attempt finds nothing: "0 tours" and no rows`, pts: 1, t: rs => tx(rs[3], '#n') === '0 tours' && rows(rs[3], '#tours').length === 0 }
    ]
  };

  const restock = {
    key: 'restock', title: 'Restock with exec()',
    spec: () => `**Q2 · PDO exec()** (10 marks)

The page has a form with a button named ${C('restock')}. Complete the PHP (table ${C('products')}: id, name, category, price, stock, rating):

1. Connect with PDO to ${C('uob')} on ${C('localhost')} (user ${C('root')}, empty password) inside ${C('try')} / ${C('catch (PDOException $e)')}.
2. When the form is posted, add **5** to the stock of every product of the category ${C('Electronics')} with ${C('exec()')}, and print ${C('<p id="msg">N products updated</p>')} using the **number that exec returns**.
3. Always print ${C('<ul id="list">')} with one ${C('<li>')} per Electronics product, ordered by name, written as ${C('Name (stock)')}.`,
    starter: () => ({ php: `<?php\n\n?>\n<form method="post"><button type="submit" name="restock">Restock Electronics</button></form>` }),
    model: () => ({ php: `<?php
${PDO_HEAD}
  if (isset($_POST["restock"])) {
    $n = $db->exec("UPDATE products SET stock = stock + 5 WHERE category = 'Electronics'");
    echo '<p id="msg">' . $n . ' products updated</p>';
  }
  echo '<ul id="list">';
  $result = $db->query("SELECT name, stock FROM products WHERE category = 'Electronics' ORDER BY name");
  while ($row = $result->fetch()) {
    echo '<li>' . $row["name"] . ' (' . $row["stock"] . ')</li>';
  }
  echo '</ul>';
} catch (PDOException $e) {
  echo "Error: " . $e->getMessage();
}
?>
<form method="post"><button type="submit" name="restock">Restock Electronics</button></form>` }),
    requests: [{}, post('restock='), post('restock=')],
    checks: () => [
      connect, trycatch,
      { d: R`Changes the stock with ${C('exec()')}`, pts: 1, t: (rs, src) => /->\s*exec\s*\(/.test(code(src)) },
      { d: R`The UPDATE adds 5 to the stock and has ${C("WHERE category = 'Electronics'")}`, pts: 1, t: (rs, src) => /UPDATE\s+products\s+SET\s+stock\s*=\s*stock\s*\+\s*5\s+WHERE\s+category\s*=\s*'Electronics'/i.test(strs(src)) },
      { d: R`The message uses the number returned by ${C('exec')}: a variable holds it`, pts: 1, t: (rs, src) => /\$\w+\s*=\s*\$\w+\s*->\s*exec\s*\(/.test(code(src)) },
      { d: R`After the first post: "3 products updated"`, pts: 1, t: rs => tx(rs[1], '#msg') === '3 products updated' },
      { d: R`The list after the first post: Calculator (20), Headphones (13), USB cable (40)`, pts: 1, t: rs => all(rs[1], '#list li').join('|') === 'Calculator (20)|Headphones (13)|USB cable (40)' },
      { d: R`The second post adds 5 again: Calculator (25), Headphones (18), USB cable (45)`, pts: 1, t: rs => all(rs[2], '#list li').join('|') === 'Calculator (25)|Headphones (18)|USB cable (45)' },
      { d: 'A plain visit shows the list (Calculator 15, Headphones 8, USB cable 35) and no message', pts: 1, t: rs => all(rs[0], '#list li').join('|') === 'Calculator (15)|Headphones (8)|USB cable (35)' && !rs[0].doc.querySelector('#msg') },
      { d: 'No PHP warnings or errors', pts: 1, t: rs => clean(rs) && !!rs[1].doc.querySelector('#msg') }
    ]
  };
  FINAL.addScenarios('q2', [restaurants, atrisk, tours, restock]);

  /* ================= Q3: cookies and sessions ================= */
  const ckOf = (r, name) => r && r.setCookies.find(c => c.name === name);
  const days = c => (c.expires - Date.now()) / 86400000;

  const prefs = {
    key: 'prefs', title: 'Preferences cookie',
    spec: () => `**Q3 · Cookies** (10 marks)

A form posts a ${C('theme')} (light or dark). The PHP block is **above** the form (cookies are headers, so they go before any output).

1. If the URL has ${C('?reset=1')}, delete the cookie ${C('theme')} and print ${C('<p id="msg">Reset</p>')}.
2. Otherwise, if a theme was posted, save it in the cookie ${C('theme')} for **30 days** (in seconds from now) and print ${C('<p id="msg">Saved</p>')}.
3. Print ${C('<p id="theme">Theme: X</p>')} where X is the value of the cookie ${C('theme')} **if the browser sent it**, otherwise ${C('light')}.`,
    starter: () => ({ php: `<?php\n\n?>\n<form method="post">\n  <select name="theme"><option>light</option><option>dark</option></select>\n  <button type="submit">Save</button>\n</form>` }),
    model: () => ({ php: `<?php
if (isset($_GET["reset"])) {
  setcookie("theme", "", time() - 3600);
  echo '<p id="msg">Reset</p>';
} elseif (isset($_POST["theme"])) {
  setcookie("theme", $_POST["theme"], time() + 30 * 24 * 60 * 60);
  echo '<p id="msg">Saved</p>';
}
$theme = isset($_COOKIE["theme"]) ? $_COOKIE["theme"] : "light";
echo '<p id="theme">Theme: ' . $theme . '</p>';
?>
<form method="post">
  <select name="theme"><option>light</option><option>dark</option></select>
  <button type="submit">Save</button>
</form>` }),
    requests: [{}, post('theme=dark'), {}, { query: 'reset=1' }, {}],
    checks: () => [
      { d: R`First visit: ${C('Theme: light')}`, pts: 1, t: rs => tx(rs[0], '#theme') === 'Theme: light' },
      { d: R`Posting "dark" prints "Saved" and sets the cookie ${C('theme')} to "dark"`, pts: 1, t: rs => { const c = ckOf(rs[1], 'theme'); return tx(rs[1], '#msg') === 'Saved' && !!c && c.value === 'dark'; } },
      { d: 'The cookie expires in 30 days (in seconds from now)', pts: 2, t: rs => { const c = ckOf(rs[1], 'theme'); return !!c && !!c.expires && Math.abs(days(c) - 30) < 0.01; } },
      { d: R`On the same request the page still shows ${C('Theme: light')} (the cookie arrives with the next request)`, pts: 1, t: rs => tx(rs[1], '#theme') === 'Theme: light' },
      { d: R`The next visit reads ${C('$_COOKIE')}: ${C('Theme: dark')}`, pts: 2, t: rs => tx(rs[2], '#theme') === 'Theme: dark' },
      { d: R`${C('?reset=1')} prints "Reset" and deletes the cookie`, pts: 2, t: rs => { const c = ckOf(rs[3], 'theme'); return tx(rs[3], '#msg') === 'Reset' && !!c && c.deleted; } },
      { d: 'After the reset the theme is light again, with no warnings', pts: 1, t: rs => tx(rs[4], '#theme') === 'Theme: light' && clean(rs) }
    ]
  };

  const cart = {
    key: 'cart', title: 'Cart in the session',
    spec: () => `**Q3 · Sessions** (10 marks)

Items are posted one at a time (inputs ${C('item')} and ${C('price')}) and kept in the session as ${C('$_SESSION["cart"][item] = price')}. The PHP block is **above** the form.

1. Start the session.
2. If ${C('?empty=1')} is in the URL, remove the cart with ${C('unset')}.
3. If an item and a price are posted, store them.
4. If the cart does not exist (or is empty), print ${C('<p id="empty">Your cart is empty</p>')}.
5. Otherwise print ${C('<table id="cart">')} with a row per item (the item and its price with 3 decimals), then ${C('<p id="total">Total: X BD</p>')} (3 decimals).`,
    starter: () => ({ php: `<?php\n\n?>\n<form method="post">\n  Item <input name="item"> Price <input name="price"> <button>Add</button>\n</form>` }),
    model: () => ({ php: `<?php
session_start();
if (isset($_GET["empty"])) {
  unset($_SESSION["cart"]);
}
if (isset($_POST["item"]) && isset($_POST["price"])) {
  $_SESSION["cart"][$_POST["item"]] = $_POST["price"];
}
if (!isset($_SESSION["cart"]) || count($_SESSION["cart"]) == 0) {
  echo '<p id="empty">Your cart is empty</p>';
} else {
  echo '<table id="cart" border="1">';
  $total = 0;
  foreach ($_SESSION["cart"] as $item => $price) {
    echo "<tr><td>$item</td><td>" . number_format($price, 3) . "</td></tr>";
    $total += $price;
  }
  echo "</table>";
  echo '<p id="total">Total: ' . number_format($total, 3) . ' BD</p>';
}
?>
<form method="post">
  Item <input name="item"> Price <input name="price"> <button>Add</button>
</form>` }),
    requests: [{}, post('item=Pen&price=0.5'), post('item=Book&price=2.25'), {}, { query: 'empty=1' }],
    checks: () => [
      { d: R`Starts the session (${C('session_start()')})`, pts: 1, t: (rs, src) => /session_start\s*\(\s*\)/.test(code(src)) && !!rs[1].doc.querySelector('#cart') },
      { d: R`First visit: ${C('<p id="empty">Your cart is empty</p>')}`, pts: 1, t: rs => tx(rs[0], '#empty') === 'Your cart is empty' },
      { d: 'The posted item is stored in the session', pts: 1, t: rs => !!rs[1].session && !!rs[1].session.cart && rs[1].session.cart.Pen == 0.5 },
      { d: R`After two posts, ${C('#cart')} has 2 rows: Pen 0.500, Book 2.250`, pts: 2, t: rs => JSON.stringify(rows(rs[2], '#cart')) === JSON.stringify([['Pen', '0.500'], ['Book', '2.250']]) },
      { d: R`${C('#total')} shows "Total: 2.750 BD"`, pts: 1, t: rs => tx(rs[2], '#total') === 'Total: 2.750 BD' },
      { d: 'A plain visit later still shows both items', pts: 1, t: rs => rows(rs[3], '#cart').length === 2 },
      { d: R`${C('?empty=1')} empties the cart ("Your cart is empty")`, pts: 2, t: rs => tx(rs[4], '#empty') === 'Your cart is empty' && !rs[4].doc.querySelector('#cart') },
      { d: 'No PHP warnings or errors', pts: 1, t: rs => clean(rs) && !!rs[2].doc.querySelector('#total') }
    ]
  };

  const welcome = {
    key: 'welcome', title: 'Remember me for 6 hours',
    spec: () => `**Q3 · Cookies** (10 marks)

A form posts a ${C('name')}. The PHP block is **above** the form.

1. If a **non-empty** name is posted (ignore spaces), save it in the cookie ${C('visitor')} for **6 hours** (in seconds from now).
2. If the cookie ${C('visitor')} exists (check with ${C('isset')}), print ${C('<p id="msg">Welcome back, NAME</p>')}; otherwise print ${C('<p id="msg">Hello, guest</p>')}.`,
    starter: () => ({ php: `<?php\n\n?>\n<form method="post">Name: <input name="name"> <button type="submit">Save</button></form>` }),
    model: () => ({ php: `<?php
if (isset($_POST["name"]) && trim($_POST["name"]) != "") {
  setcookie("visitor", trim($_POST["name"]), time() + 6 * 60 * 60);
}
if (isset($_COOKIE["visitor"])) {
  echo '<p id="msg">Welcome back, ' . $_COOKIE["visitor"] . '</p>';
} else {
  echo '<p id="msg">Hello, guest</p>';
}
?>
<form method="post">Name: <input name="name"> <button type="submit">Save</button></form>` }),
    requests: [{}, post('name=Sara'), {}, post('name=+++')],
    checks: () => [
      { d: R`First visit: ${C('Hello, guest')}`, pts: 1, t: rs => tx(rs[0], '#msg') === 'Hello, guest' },
      { d: R`Posting "Sara" sets the cookie ${C('visitor')} to "Sara"`, pts: 1, t: rs => { const c = ckOf(rs[1], 'visitor'); return !!c && c.value === 'Sara'; } },
      { d: 'The cookie expires in 6 hours (in seconds from now)', pts: 2, t: rs => { const c = ckOf(rs[1], 'visitor'); return !!c && !!c.expires && Math.abs(days(c) * 24 - 6) < 0.01; } },
      { d: R`On the same request the page still says ${C('Hello, guest')}`, pts: 1, t: rs => tx(rs[1], '#msg') === 'Hello, guest' },
      { d: R`The next visit says ${C('Welcome back, Sara')}`, pts: 2, t: rs => tx(rs[2], '#msg') === 'Welcome back, Sara' },
      { d: 'A name of only spaces does not set a cookie', pts: 1, t: rs => !ckOf(rs[3], 'visitor') && tx(rs[3], '#msg') === 'Welcome back, Sara' },
      { d: R`Checks the cookie with ${C('isset($_COOKIE[…])')}`, pts: 1, t: (rs, src) => /isset\s*\(\s*\$_COOKIE\s*\[/.test(code(src)) },
      { d: 'No PHP warnings or errors', pts: 1, t: rs => clean(rs) && !!rs[2].doc.querySelector('#msg') }
    ]
  };

  const orders = {
    key: 'orders', title: 'Orders in the session',
    spec: () => `**Q3 · Sessions** (10 marks)

Orders are posted one at a time (inputs ${C('item')} and ${C('qty')}) and **appended** to a list in the session: ${C('$_SESSION["orders"][] = array("item" => …, "qty" => …)')}. The PHP block is **above** the form.

1. Start the session.
2. If ${C('?cancel=1')} is in the URL, remove the **last** order with ${C('array_pop')}.
3. If an item and a qty are posted, append the order.
4. If there are no orders, print ${C('<p id="none">No orders yet</p>')}.
5. Otherwise print ${C('<table id="orders">')} with a row per order (item, qty), then ${C('<p id="n">N orders</p>')} and ${C('<p id="qty">Total quantity: X</p>')}.`,
    starter: () => ({ php: `<?php\n\n?>\n<form method="post">\n  Item <input name="item"> Qty <input name="qty"> <button>Add</button>\n</form>` }),
    model: () => ({ php: `<?php
session_start();
if (isset($_GET["cancel"]) && isset($_SESSION["orders"])) {
  array_pop($_SESSION["orders"]);
}
if (isset($_POST["item"]) && isset($_POST["qty"])) {
  $_SESSION["orders"][] = array("item" => $_POST["item"], "qty" => $_POST["qty"]);
}
if (!isset($_SESSION["orders"]) || count($_SESSION["orders"]) == 0) {
  echo '<p id="none">No orders yet</p>';
} else {
  echo '<table id="orders" border="1">';
  $sum = 0;
  foreach ($_SESSION["orders"] as $order) {
    echo "<tr><td>" . $order["item"] . "</td><td>" . $order["qty"] . "</td></tr>";
    $sum += $order["qty"];
  }
  echo "</table>";
  echo '<p id="n">' . count($_SESSION["orders"]) . ' orders</p>';
  echo '<p id="qty">Total quantity: ' . $sum . '</p>';
}
?>
<form method="post">
  Item <input name="item"> Qty <input name="qty"> <button>Add</button>
</form>` }),
    requests: [{}, post('item=Pen&qty=3'), post('item=Book&qty=2'), { query: 'cancel=1' }, { query: 'cancel=1' }],
    checks: () => [
      { d: R`Starts the session (${C('session_start()')})`, pts: 1, t: (rs, src) => /session_start\s*\(\s*\)/.test(code(src)) && !!rs[1].doc.querySelector('#orders') },
      { d: R`First visit: ${C('<p id="none">No orders yet</p>')}`, pts: 1, t: rs => tx(rs[0], '#none') === 'No orders yet' },
      { d: R`Appends each order with ${C('$_SESSION["orders"][] = …')}`, pts: 1, t: (rs, src) => /\$_SESSION\s*\[\s*["']orders["']\s*\]\s*\[\s*\]\s*=/.test(src) },
      { d: R`After two posts, ${C('#orders')} has 2 rows: Pen 3, Book 2`, pts: 2, t: rs => JSON.stringify(rows(rs[2], '#orders')) === JSON.stringify([['Pen', '3'], ['Book', '2']]) },
      { d: R`${C('#n')} shows "2 orders"`, pts: 1, t: rs => tx(rs[2], '#n') === '2 orders' },
      { d: R`${C('#qty')} shows "Total quantity: 5"`, pts: 1, t: rs => tx(rs[2], '#qty') === 'Total quantity: 5' },
      { d: R`${C('?cancel=1')} removes the last order: only Pen 3 is left`, pts: 1, t: rs => JSON.stringify(rows(rs[3], '#orders')) === JSON.stringify([['Pen', '3']]) && tx(rs[3], '#qty') === 'Total quantity: 3' },
      { d: R`The removal uses ${C('array_pop')}`, pts: 1, t: (rs, src) => /array_pop\s*\(/.test(code(src)) },
      { d: 'A second cancel leaves "No orders yet", with no warnings', pts: 1, t: rs => tx(rs[4], '#none') === 'No orders yet' && clean(rs) }
    ]
  };
  FINAL.addScenarios('q3', [prefs, cart, welcome, orders]);
})();

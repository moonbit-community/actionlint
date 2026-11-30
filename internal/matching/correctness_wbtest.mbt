///|
test "runner and config glob dialects match their own character classes and segments" {
  assert_true(glob_match("foo[!x]", "foo!", false))
  assert_false(glob_match("foo[!x]", "fooy", false))
  assert_true(glob_match("foo[!x]", "fooy", true))
  assert_true(glob_match("foo[^x]", "fooy", false))
  assert_true(glob_match("[!]", "!", false))
  assert_false(glob_valid("[!]"))
  assert_true(parse_path_glob("[]", false) is None)
  assert_true(glob_match("a/**/b", "a/b", true))
  assert_true(glob_match("a/**/b", "a/x/y/b", true))
  assert_false(glob_match("a**b", "a/x/b", true))
  assert_true(glob_match("foo/**", "foo", true))
  assert_true(glob_match("[z-a]", "z", true))
  assert_false(glob_match("[z-a]", "z", false))
  assert_true(glob_match("{a,b}/**/*.yml", "b/main.yml", true))
  assert_false(glob_match("{a,b}", "a", false))
  assert_true(glob_match("[é-中]", "界", false) == false)
}

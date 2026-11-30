///|
let regex_cache : Map[String, @string.Regex] = Map([])

///|
pub fn cached_regex(pattern : String) -> @string.Regex raise {
  if regex_cache.get(pattern) is Some(regex) {
    return regex
  }
  let regex = @string.Regex(pattern)
  regex_cache[pattern] = regex
  regex
}

package com.aquapulse

class BloomFilter(size: Int, numHashes: Int) {

  require(size > 0 && numHashes > 0)

  private val bitArray = new java.util.BitSet(size)

  private def hash(value: String, seed: Int): Int = {
    val hashValue = scala.util.hashing.MurmurHash3.stringHash(value, seed)
    Math.floorMod(hashValue, size)
  }
  def add(value: String): Unit = {
    for (i <- 0 until numHashes) {
      val index = hash(value, i)
      bitArray.set(index)
    }
  }
  def mightContain(value: String): Boolean = {
    (0 until numHashes).forall { i =>
      val index = hash(value, i)
      bitArray.get(index)
    }
  }

}
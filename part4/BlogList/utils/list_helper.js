const dummy = (blogs) => {
    return 1
}

const totalLikes = blogs => {
    let likes = 0

    blogs.forEach(blog => {
        likes += blog.likes
    });
    console.log("number of total likes in tests ", likes)
    return likes
}

module.exports = {
  dummy, totalLikes
}